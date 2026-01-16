import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { BASE_URL, prismaClient } from '../../utils/db';
import { allowRoles } from '../../utils/authorize';

export default async function adminCars(fastify: FastifyInstance) {
  fastify.get<{
    Params: {
      car_id: string;
    };
  }>(
    '/:car_id',
    { preHandler: [fastify.authenticate, allowRoles(['admin'])] },
    async (
      req: FastifyRequest<{
        Params: {
          car_id: string;
        };
      }>,
      res: FastifyReply
    ) => {
      // TODO na to kanw na epistefei ta pollapla relations gia ta pedia me multiple choice dropdown
      const car = await prismaClient.car.findUnique({
        where: {
          id: Number(req.params.car_id),
          deleted: false,
        },
      });

      const path = car?.path;

      const data = {
        ...car,
        path: `${BASE_URL}/uploads/cars/${path}`,
      };

      return res.send({
        status: 'success',
        data,
      });
    }
  );

  fastify.post(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      // @ts-ignore
      const { categories, fuel_types, ...carData } = req.body;

      const data = await prismaClient.car.create({
        data: {
          ...carData,
          available: true,
          ...(categories && {
            categories: {
              create: Array.isArray(categories)
                ? categories.map((cat: string) => ({ category: cat }))
                : [{ category: categories }],
            },
          }),
          ...(fuel_types && {
            fuel_types: {
              create: Array.isArray(fuel_types)
                ? fuel_types.map((fuel: string) => ({ fuel_type: fuel }))
                : [{ fuel_type: fuel_types }],
            },
          }),
        },
        include: {
          categories: true,
          fuel_types: true,
        },
      });

      return res.send({ status: 'success', data });
    }
  );

  fastify.put(
    '/:id',
    { preHandler: [fastify.authenticate, allowRoles(['admin'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      const { id } = req.params as { id: string };

      // @ts-ignore
      const { categories, fuel_types, ...carData } = req.body;

      const data = await prismaClient.car.update({
        where: { id: Number(id) },
        data: {
          ...carData,
          path: carData.path.split('/')[carData.path.split('/').length - 1],
          ...(categories && {
            categories: {
              deleteMany: {},
              create: Array.isArray(categories)
                ? categories.map((cat: string) => ({ category: cat }))
                : [{ category: categories }],
            },
          }),

          ...(fuel_types && {
            fuel_types: {
              deleteMany: {},
              create: Array.isArray(fuel_types)
                ? fuel_types.map((fuel: string) => ({ fuel_type: fuel }))
                : [{ fuel_type: fuel_types }],
            },
          }),
        },
        include: {
          categories: true,
          fuel_types: true,
        },
      });

      return res.send({ status: 'success', data });
    }
  );
}
