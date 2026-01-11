import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { prismaClient } from '../utils/db';

export default async function account(fastify: FastifyInstance) {
  fastify.get(
    '/',
    { preHandler: [fastify.authenticate] },
    async (req: FastifyRequest, res: FastifyReply) => {
      const data = await prismaClient.user.findFirst({
        select: {
          id: true,
          email: true,
          username: true,
          role: true,
        },
        where: {
          id: req.user.id,
        },
      });

      if (!data) {
        return res.status(404).send({ status: 'error', message: 'User does not exist' });
      }

      return res.send({ status: 'success', data });
    }
  );
}
