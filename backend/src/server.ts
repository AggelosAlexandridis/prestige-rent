import Fastify, { FastifyReply, FastifyRequest } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import globalRoutes from './routes/globalRoutes';
import account from './routes/account';
import cars from './routes/client/cars';
import likes from './routes/client/likes';
import bookings from './routes/client/bookings';
import { eventsRoute } from './routes/events';
import path from 'path';
import fastifyStatic from '@fastify/static';
import { prismaClient } from './utils/db';
import './cron/cleanupBookings';

async function startServer() {
  const fastify = Fastify({ logger: true });

  // Cors setup
  await fastify.register(cors, {
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
  });

  // JWT setup
  await fastify.register(jwt, { secret: process.env.JWT_SECRET || 'su5afub@r14141!!asd' });

  // Static Images Setup
  fastify.register(fastifyStatic, {
    root: path.join(process.cwd(), 'uploads'),
    prefix: '/uploads/',
  });

  // Middleware
  fastify.decorate('authenticate', async (req: FastifyRequest, res: FastifyReply) => {
    try {
      const payload = await req.jwtVerify<{ userId: number; role: string }>();

      const user = await prismaClient.user.findFirst({
        where: { id: payload.userId, role: payload.role },
      });

      if (!user) {
        return res.status(401).send({ status: 'error', message: 'User not found' });
      }

      req.user = user;
    } catch (err) {
      return res.status(401).send({ status: 'error', message: 'Unauthorized' });
    }
  });

  // Routes
  await fastify.register(globalRoutes, { prefix: '/api' });
  await fastify.register(account, { prefix: '/api/account' });

  // Client Routes
  await fastify.register(cars, { prefix: '/api/cars' });
  await fastify.register(bookings, { prefix: '/api/bookings' });
  await fastify.register(likes, { prefix: '/api/likes' });

  // Admin Routes

  // Events route
  await fastify.register(eventsRoute, { prefix: '/api' });

  fastify.ready(err => {
    if (err) throw err;
    console.log('Registered routes:');
    fastify.printRoutes();
  });

  // Start
  fastify.listen({ host: '0.0.0.0', port: 4567 }, (err, address) => {
    if (err) throw err;
    console.log('Server listening on', address);
  });
}

startServer();
