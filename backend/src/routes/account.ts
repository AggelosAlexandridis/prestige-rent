import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { BASE_URL, prismaClient } from '../utils/db';

export default async function account(fastify: FastifyInstance) {
  fastify.get(
    '/',
    { preHandler: [fastify.authenticate] },
    async (req: FastifyRequest, res: FastifyReply) => {
      const user = await prismaClient.user.findUnique({
        select: {
          id: true,
          email: true,
          username: true,
          role: true,
          path: true,
        },
        where: {
          id: req.user.id,
        },
      });

      if (!user) {
        return res.status(404).send({ status: 'error', message: 'User does not exist' });
      }

      const path = user?.path;
      if (path) user.path = `${BASE_URL}/uploads/pfp/${path}`;

      return res.send({ status: 'success', data: user });
    }
  );
}
