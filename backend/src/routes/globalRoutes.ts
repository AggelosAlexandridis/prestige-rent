import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import bcrypt from 'bcrypt';
import { prismaClient } from '../utils/db';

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

      const hashedPasswd = await bcrypt.hash(req.body?.password, 12);

      if (user) {
        if (user.deleted === false) {
          return res.status(400).send({ status: 'error', message: 'User already exists' });
        } else {
          const reactivatedUser = await prismaClient.user.update({
            where: {
              id: Number(user.id),
            },
            data: {
              deleted: false,
              deleted_date: null,
              password: hashedPasswd,
              username: req.body?.username,
            },
          });
          if (reactivatedUser) {
            return res.send({ status: 'ok' });
          }
          return res.status(500).send({ status: 'error', message: 'Internal Error' });
        }
      }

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
      rememberMe: boolean;
    };
  }>(
    '/login',
    async (
      req: FastifyRequest<{
        Body: {
          emailOrUsername: string;
          password: string;
          rememberMe: boolean;
        };
      }>,
      res: FastifyReply
    ) => {
      const user = await prismaClient.user.findFirst({
        where: {
          OR: [{ email: req.body?.emailOrUsername }, { username: req.body?.emailOrUsername }],
        },
      });

      console.log('DASDA', req.body?.emailOrUsername, user);

      if (!user) {
        return res.status(404).send({ status: 'error', message: 'User Not Found' });
      }

      const valid = await bcrypt.compare(req.body?.password, user.password);
      if (!valid) {
        return res.status(401).send({ status: 'error', message: 'Invalid Credentials' });
      }

      const token = fastify.jwt.sign(
        { userId: user.id, role: user.role },
        { expiresIn: req.body.rememberMe ? '30d' : '4h' }
      );

      return res.send({ status: 'ok', token: token });
    }
  );
}
