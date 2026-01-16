import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { BASE_URL, prismaClient } from '../../utils/db';
import { allowRoles } from '../../utils/authorize';

export default async function likes(fastify: FastifyInstance) {
  fastify.get(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      const data = await prismaClient.car.findMany({
        include: {
          likes: {
            where: {
              deleted: false,
              user_id: req.user.id,
            },
          },
        },
        where: {
          deleted: false,
          likes: {
            some: {
              deleted: false,
              user_id: req.user.id,
            },
          },
        },
      });

      if (!data) {
        return res.status(404).send({ status: 'error', message: 'No cars found.' });
      }

      const formattedData = data.map((car: any) => {
        const obj = { ...car, path: `${BASE_URL}/uploads/cars/${car.path}`, liked: true };
        delete obj.likes;

        return obj;
      });

      return res.send({ status: 'success', data: formattedData });
    }
  );

  fastify.post<{
    Querystring: { car_id: string };
  }>(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest<{ Querystring: { car_id: string } }>, res: FastifyReply) => {
      const data = await prismaClient.likes.upsert({
        where: {
          car_id_user_id: {
            car_id: Number(req.query?.car_id),
            user_id: req.user.id,
          },
        },
        update: {
          deleted: false,
          deleted_date: null,
        },
        create: {
          car_id: Number(req.query?.car_id),
          user_id: req.user.id,
        },
      });

      return res.send({ status: 'success', data });
    }
  );

  fastify.delete<{
    Querystring: { car_id: string };
  }>(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest<{ Querystring: { car_id: string } }>, res: FastifyReply) => {
      const carId = Number(req.query?.car_id);

      if (!carId) {
        return res.code(400).send({ message: 'Invalid car id' });
      }

      await prismaClient.likes.update({
        where: {
          car_id_user_id: {
            car_id: carId,
            user_id: req.user.id,
          },
        },
        data: {
          deleted: true,
          deleted_date: new Date(),
        },
      });

      return res.code(204).send();
    }
  );
}
