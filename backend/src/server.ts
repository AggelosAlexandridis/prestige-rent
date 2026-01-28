import Fastify, { FastifyReply, FastifyRequest } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import path from 'path';
import fs from 'fs/promises';
import { prismaClient } from './utils/db';

import globalRoutes from './routes/globalRoutes';
import account from './routes/account';
import cars from './routes/client/cars';
import likes from './routes/client/likes';
import cards from './routes/client/cards';
import bookings from './routes/client/bookings';
import adminCars from './routes/admin/adminCars';
import uploadRoutes from './routes/upload';
import adminUsers from './routes/admin/adminUsers';
import placesRoutes from './routes/places';
import { eventsRoute } from './routes/events';
import './cron/cleanupBookings';

async function startServer() {
  const fastify = Fastify({ logger: true });

  // Ensure uploads directory exists
  const uploadsDir = path.join(process.cwd(), 'uploads');
  await fs.mkdir(uploadsDir, { recursive: true });

  fastify.addHook('onRequest', async (request, reply) => {
    // Always set CORS headers
    const origin = request.headers.origin || '*';
    reply.header('Access-Control-Allow-Origin', origin);
    reply.header('Access-Control-Allow-Credentials', 'true');
    reply.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    reply.header(
      'Access-Control-Allow-Headers',
      'Origin, X-Requested-With, Content-Type, Accept, Authorization'
    );
    reply.header('Access-Control-Max-Age', '86400');

    // Immediately respond to OPTIONS
    if (request.method === 'OPTIONS') {
      reply.code(200).send();
      return reply;
    }
  });

  // CORS setup
  await fastify.register(cors, {
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization'],
    exposedHeaders: ['Authorization'],
    maxAge: 86400,
  });

  // JWT setup
  await fastify.register(jwt, { secret: process.env.JWT_SECRET || 'su5afub@r14141!!asd' });

  // Multipart for uploads
  await fastify.register(multipart, {
    limits: { fileSize: 5 * 1024 * 1024 },
  });

  // Static files
  fastify.register(fastifyStatic, {
    root: uploadsDir,
    prefix: '/uploads/',
  });

  // Middleware: authenticate
  fastify.decorate('authenticate', async (req: FastifyRequest, res: FastifyReply) => {
    try {
      const payload = await req.jwtVerify<{ userId: number; role: string }>();
      const user = await prismaClient.user.findFirst({
        where: { id: payload.userId, role: payload.role },
      });
      if (!user) return res.status(401).send({ status: 'error', message: 'User not found' });
      req.user = user;
    } catch {
      return res.status(401).send({ status: 'error', message: 'Unauthorized' });
    }
  });

  // Routes
  await fastify.register(globalRoutes, { prefix: '/api' });
  await fastify.register(account, { prefix: '/api/account' });
  await fastify.register(placesRoutes, { prefix: '/api/places' });

  // Client routes
  await fastify.register(cars, { prefix: '/api/cars' });
  await fastify.register(cards, { prefix: '/api/cards' });

  // Admin routes
  await fastify.register(adminCars, { prefix: '/api/admin/cars' });
  await fastify.register(adminUsers, { prefix: '/api/admin/users' });

  // Events
  await fastify.register(eventsRoute, { prefix: '/api' });

  // Routes with rate limiting
  // uploads
  await fastify.register(async instance => {
    await instance.register(rateLimit, {
      max: 4,
      timeWindow: '1 minute',
      keyGenerator: (req: any) => req.user?.id ?? req.ip,
      errorResponseBuilder: (req, context) => ({
        status: 'rate_limit_error',
        message: `Too many uploads. Try again in ${Math.ceil(context.ttl / 1000)}s`,
      }),
    });
    await fastify.register(uploadRoutes, { prefix: '/api/upload' });
  });

  // user bookings
  await fastify.register(async instance => {
    await instance.register(rateLimit, {
      max: 4,
      timeWindow: '1 minute',
      keyGenerator: (req: any) => req.user?.id ?? req.ip,
      errorResponseBuilder: (req, context) => ({
        status: 'rate_limit_error',
        message: `Too many bookings. Try again in ${Math.ceil(context.ttl / 1000)}s`,
      }),
    });
    await fastify.register(bookings, { prefix: '/api/bookings' });
  });

  // user likes
  await fastify.register(async instance => {
    await instance.register(rateLimit, {
      max: 20,
      timeWindow: '1 minute',
      keyGenerator: (req: any) => req.user?.id ?? req.ip,
      errorResponseBuilder: (req, context) => ({
        status: 'rate_limit_error',
        message: `Too many likes. Try again in ${Math.ceil(context.ttl / 1000)}s`,
      }),
    });
    await fastify.register(likes, { prefix: '/api/likes' });
  });

  // Print routes for debug
  fastify.ready(err => {
    if (err) throw err;
    console.log('Registered routes:');
    fastify.printRoutes();
  });

  // Start server
  fastify.listen({ host: '0.0.0.0', port: 4567 }, (err, address) => {
    if (err) throw err;
    console.log('Server listening on', address);
  });
}

startServer();
