import { FastifyInstance } from 'fastify';
import { appEvents } from '../events/emitter';

export async function eventsRoute(fastify: FastifyInstance) {
  fastify.get('/events', (req, reply) => {
    reply.raw.setHeader('Content-Type', 'text/event-stream');
    reply.raw.setHeader('Cache-Control', 'no-cache');
    reply.raw.setHeader('Connection', 'keep-alive');
    reply.raw.setHeader(
      'Access-Control-Allow-Origin',
      req.headers.origin || '*'
    );

    reply.hijack();

    reply.raw.flushHeaders?.();

    reply.raw.write(': connected\n\n');

    const sendUpdate = () => {
      reply.raw.write(
        `event: availability-updated\ndata: update\n\n`
      );
    };

    appEvents.on('availability-updated', sendUpdate);

    const heartbeat = setInterval(() => {
      reply.raw.write(': heartbeat\n\n');
    }, 25000);

    req.raw.on('close', () => {
      clearInterval(heartbeat);
      appEvents.off('availability-updated', sendUpdate);
    });
  });
}
