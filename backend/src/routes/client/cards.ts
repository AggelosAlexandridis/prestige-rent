import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { allowRoles } from '../../utils/authorize';
import { prismaClient } from '../../utils/db';

export default async function cards(fastify: FastifyInstance) {
  fastify.get(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      const data = await prismaClient.cards.findMany({
        where: {
          deleted: false,
          user_id: req.user.id,
        },
      });

      return res.send({ status: 'ok', data });
    }
  );

  fastify.get<{ Params: { card_id: number } }>(
    '/:card_id',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest<{ Params: { card_id: number } }>, res: FastifyReply) => {
      const data = await prismaClient.cards.findMany({
        where: {
          deleted: false,
          user_id: req.user.id,
          id: Number(req.params.card_id),
        },
      });

      return res.send({ status: 'ok', data });
    }
  );
}
