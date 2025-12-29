import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { appEvents } from '../events/emitter';

export async function eventsRoute(fastify: FastifyInstance) {
  fastify.get(
    '/events',
    {
      config: {
        cors: {
          origin: true,
          credentials: false,
        },
      },
    },
    async (req: FastifyRequest, res: FastifyReply) => {
      res.raw.setHeader('Content-Type', 'text/event-stream');
      res.raw.setHeader('Cache-Control', 'no-cache');
      res.raw.setHeader('Connection', 'keep-alive');
      res.raw.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');

      res.raw.flushHeaders?.();

      const sendUpdate = () => {
        res.raw.write('event: availability-updated\ndata: update\n\n');
      };

      appEvents.on('availability-updated', sendUpdate);

      res.raw.on('close', () => {
        appEvents.off('availability-updated', sendUpdate);
      });
    }
  );
}
