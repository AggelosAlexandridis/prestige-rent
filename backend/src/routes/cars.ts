import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { prismaClient } from '../../utils/db';

export default async function cars(fastify: FastifyInstance) {
  fastify.get(
    '/',
    { preHandler: [fastify.authenticate] },
    async (req: FastifyRequest, res: FastifyReply) => {
      const data = await prismaClient.car.findMany({
        include: {
          likes: {
            where: {
              deleted: false,
            },
          },
          bookings: {
            where: {
              deleted: false,
              to_date: {
                gte: new Date(),
              },
            },
            orderBy: {
              to_date: 'asc',
            },
            take: 1,
          },
        },
        orderBy: {
          hourly_price: 'desc',
        },
        where: {
          deleted: false,
        },
      });

      if (!data) {
        return res.status(404).send({ status: 'error', message: 'No cars found.' });
      }

      const formattedData = data.map((car: any) => {
        const obj = {
          ...car,
          path: `http://localhost:4567/uploads/${car.path}`,
          liked: car?.likes?.some((i: any) => i.user_id === req.user.id),
          booked_till: car?.bookings?.[0]?.to_date ?? undefined,
        };
        delete obj.likes;

        return obj;
      });

      return res.send({ status: 'success', data: formattedData });
    }
  );

  fastify.get<{
    Params: { car_id: string };
  }>(
    '/:car_id',
    { preHandler: [fastify.authenticate] },
    async (req: FastifyRequest<{ Params: { car_id: string } }>, res: FastifyReply) => {
      const data = await prismaClient.car.findUnique({
        include: {
          likes: {
            where: {
              deleted: false,
            },
          },
        },
        where: {
          id: Number(req.params.car_id),
          deleted: false,
        },
      });

      if (!data) {
        return res.status(404).send({ status: 'error', message: 'Car not found.' });
      }

      const formattedData = {
        ...data,
        path: `http://localhost:4567/uploads/${data.path}`,
        liked: data.likes?.some((i: any) => i.user_id === req.user.id),
      };

      delete (formattedData as any).likes;

      return res.send({ status: 'success', data: formattedData });
    }
  );
}
