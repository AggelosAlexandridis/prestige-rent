import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { BASE_URL, prismaClient } from '../utils/db';
import bcrypt from 'bcrypt';

interface UpdateUserBody {
  username?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  age?: number;
  driving_license_id?: string;
  path?: string;
}

interface PasswordResetBody {
  current_password: string;
  new_password: string;
  repeat_password: string;
}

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
          first_name: true,
          last_name: true,
          age: true,
          driving_license_id: true,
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

  fastify.put<{ Body: UpdateUserBody }>(
    '/',
    { preHandler: [fastify.authenticate] },
    async (req: FastifyRequest<{ Body: UpdateUserBody }>, res: FastifyReply) => {
      const user = await prismaClient.user.update({
        where: {
          id: req.user.id,
        },
        data: {
          ...req.body,
          ...(req.body.path && {
            path: req.body.path.split('/')[req.body.path.split('/').length - 1],
          }),
        },
      });

      if (!user) {
        return res.status(404).send({ status: 'error', message: 'User does not exist' });
      }

      return res.send({ status: 'success' });
    }
  );

  fastify.put<{
    Body: PasswordResetBody;
  }>(
    '/password-reset',
    { preHandler: [fastify.authenticate] },
    async (req: FastifyRequest<{ Body: PasswordResetBody }>, res: FastifyReply) => {
      const user = await prismaClient.user.findUnique({
        where: {
          id: req.user.id,
          deleted: false,
        },
      });

      if (!user) {
        return res.status(404).send({ status: 'error', message: 'User does not exist' });
      }

      if (await bcrypt.compare(req.body.current_password, user.password)) {
        const hashedPassword = await bcrypt.hash(req.body.new_password, 12);
        const resetPassword = await prismaClient.user.update({
          where: {
            id: req.user.id,
          },
          data: {
            password: hashedPassword,
          },
        });

        if (!resetPassword) {
          return res.status(500).send({ status: 'error', message: 'Internal Error' });
        }
        return res.send({ status: 'success' });
      }

      return res.status(403).send({ status: 'error', message: 'Wrong password' });
    }
  );
}
