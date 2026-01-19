import Fastify, { FastifyReply, FastifyRequest } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import globalRoutes from './routes/globalRoutes';
import account from './routes/account';
import cars from './routes/client/cars';
import likes from './routes/client/likes';
import bookings from './routes/client/bookings';
import adminCars from './routes/admin/adminCars';
import uploadRoutes from './routes/upload';
import { eventsRoute } from './routes/events';
import path from 'path';
import fastifyStatic from '@fastify/static';
import { prismaClient } from './utils/db';
import fs from 'fs/promises';
import './cron/cleanupBookings';
import adminUsers from './routes/admin/adminUsers';
import placesRoutes from './routes/places';

async function startServer() {
  const fastify = Fastify({ logger: true });

  // Make sure uploads directory exists
  const uploadsDir = path.join(process.cwd(), 'uploads');
  await fs.mkdir(uploadsDir, { recursive: true });

  // Cors setup
  await fastify.register(cors, {
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
  });

  // JWT setup
  await fastify.register(jwt, { secret: process.env.JWT_SECRET || 'su5afub@r14141!!asd' });

  // Multipart support for file uploads
  await fastify.register(multipart, {
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
  });

  // Static Images Setup
  fastify.register(fastifyStatic, {
    root: uploadsDir,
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
  await fastify.register(uploadRoutes, { prefix: '/api/upload' });
  await fastify.register(placesRoutes, { prefix: '/api/places' });

  // Client Routes
  await fastify.register(cars, { prefix: '/api/cars' });
  await fastify.register(bookings, { prefix: '/api/bookings' });
  await fastify.register(likes, { prefix: '/api/likes' });

  // Admin Routes
  await fastify.register(adminCars, { prefix: '/api/admin/cars' });
  await fastify.register(adminUsers, { prefix: '/api/admin/users' });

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
