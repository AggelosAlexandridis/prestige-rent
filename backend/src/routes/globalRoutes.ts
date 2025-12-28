import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import bcrypt from 'bcrypt';
import { prismaClient } from '../../utils/db';

export default async function globalRoutes(fastify: FastifyInstance) {
  fastify.post<{
    Body: {
      email: string;
      username: string;
      password: string;
    };
  }>(
    '/register',
    async (
      req: FastifyRequest<{
        Body: {
          email: string;
          username: string;
          password: string;
        };
      }>,
      res: FastifyReply
    ) => {
      const user = await prismaClient.user.findFirst({
        where: {
          OR: [{ email: req.body?.email }, { username: req.body?.username }],
        },
      });

      if (user) {
        return res.status(400).send({ status: 'error', message: 'User already exists' });
      }

      const hashedPasswd = await bcrypt.hash(req.body?.password, 12);

      const newUser = await prismaClient.user.create({
        data: {
          email: req.body?.email,
          username: req.body?.username,
          password: hashedPasswd,
        },
      });

      if (newUser) {
        return res.send({ status: 'ok' });
      }
      return res.status(500).send({ status: 'error', message: 'Error creating user' });
    }
  );

  fastify.post<{
    Body: {
      emailOrUsername: string;
      password: string;
    };
  }>(
    '/login',
    async (
      req: FastifyRequest<{
        Body: {
          emailOrUsername: string;
          password: string;
        };
      }>,
      res: FastifyReply
    ) => {
      const user = await prismaClient.user.findFirst({
        where: {
          OR: [{ email: req.body?.emailOrUsername }, { username: req.body?.emailOrUsername }],
        },
      });

      if (!user) {
        return res.status(404).send({ status: 'error', message: 'User Not Found' });
      }

      const valid = await bcrypt.compare(req.body?.password, user.password);
      if (!valid) {
        return res.status(401).send({ status: 'error', message: 'Invalid Credentials' });
      }

      const token = fastify.jwt.sign({ userId: user.id }, { expiresIn: '7d' });

      return res.send({ status: 'ok', token: token });
    }
  );

  fastify.post('/logout', { preHandler: [fastify.authenticate] }, async (_, reply) => {
    return reply.code(204).send();
  });
}
