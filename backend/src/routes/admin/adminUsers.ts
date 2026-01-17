import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { BASE_URL, prismaClient } from '../../utils/db';
import { allowRoles } from '../../utils/authorize';
import bcrypt from 'bcrypt';

interface UpdateUserBody {
  username?: string;
  email?: string;
  role?: string;
  first_name?: string;
  last_name?: string;
  age?: number;
  driving_license_id?: string;
  path?: string;
}

export default async function adminUsers(fastify: FastifyInstance) {
  fastify.get<{
    Querystring: {
      search?: string;
    };
  }>(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin'])] },
    async (
      req: FastifyRequest<{
        Querystring: {
          search?: string;
        };
      }>,
      res: FastifyReply
    ) => {
      const search = req.query.search;
      const users = await prismaClient.user.findMany({
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          first_name: true,
          last_name: true,
          age: true,
          driving_license_id: true,
          path: true,
          deleted: true,
        },
        where: {
          ...(search && {
            OR: [
              { username: { contains: search } },
              { email: { contains: search } },
              { first_name: { contains: search } },
              { last_name: { contains: search } },
            ],
          }),
          deleted: false,
        },
        orderBy: [{ role: 'asc' }, { first_name: 'asc' }, { last_name: 'asc' }, { email: 'asc' }],
      });

      const data = users?.map(user => {
        const path = user?.path;
        //@ts-ignore
        delete user?.password;
        return { ...user, path: path ? `${BASE_URL}/uploads/pfp/${path}` : undefined };
      });

      return res.send({
        status: 'success',
        data,
      });
    }
  );

  fastify.get<{
    Params: {
      id: string;
    };
  }>(
    '/:id',
    { preHandler: [fastify.authenticate, allowRoles(['admin'])] },
    async (
      req: FastifyRequest<{
        Params: {
          id: string;
        };
      }>,
      res: FastifyReply
    ) => {
      const user = await prismaClient.user.findUnique({
        where: {
          id: Number(req.params.id),
          deleted: false,
        },
      });

      const data = {
        ...user,
        path:
          user?.path && user.path !== 'null' && user.path !== ''
            ? `${BASE_URL}/uploads/pfp/${user.path}`
            : undefined,
      };

      return res.send({
        status: 'success',
        data,
      });
    }
  );

  fastify.post<{ Body: UpdateUserBody }>(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin'])] },
    async (req: FastifyRequest<{ Body: UpdateUserBody }>, res: FastifyReply) => {
      const hashedPasswd = await bcrypt.hash('changeme', 12);

      const data = await prismaClient.user.create({
        data: {
          ...req.body,
          ...(req.body.path && {
            path: req.body.path.split('/')[req.body.path.split('/').length - 1],
          }),
          password: hashedPasswd,
        },
      });

      return res.send({ status: 'success', data });
    }
  );

  fastify.put<{ Body: UpdateUserBody }>(
    '/:id',
    { preHandler: [fastify.authenticate, allowRoles(['admin'])] },
    async (req: FastifyRequest<{ Body: UpdateUserBody }>, res: FastifyReply) => {
      const { id } = req.params as { id: string };

      const data = await prismaClient.user.update({
        where: { id: Number(id) },
        data: {
          ...req.body,
          ...(req.body.path && {
            path: req.body.path.split('/')[req.body.path.split('/').length - 1],
          }),
        },
      });

      return res.send({ status: 'success', data });
    }
  );

  fastify.delete(
    '/:id',
    { preHandler: [fastify.authenticate, allowRoles(['admin'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      const { id } = req.params as { id: string };

      const data = await prismaClient.user.update({
        where: { id: Number(id) },
        data: {
          deleted: true,
          deleted_date: new Date(),
        },
      });

      return res.send({ status: 'success', data });
    }
  );
}
