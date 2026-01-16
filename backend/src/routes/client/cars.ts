import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { BASE_URL, prismaClient } from '../../utils/db';
import { allowRoles } from '../../utils/authorize';

export default async function cars(fastify: FastifyInstance) {
  fastify.get<{
    Querystring: {
      search?: string;
      brand?: string;
      model?: string;
      price_range?: [number, number];
    };
  }>(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (
      req: FastifyRequest<{
        Querystring: {
          search?: string;
          brand?: string;
          model?: string;
          price_range?: [number, number];
        };
      }>,
      res: FastifyReply
    ) => {
      console.log('FITLERS', req.query);
      //@ts-ignore
      const priceRange = req.query?.price_range || req.query?.['price_range[]'];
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
          ...(req.query?.search && {
            OR: [
              { brand: { contains: req.query?.search } },
              { model: { contains: req.query?.search } },
            ],
          }),
          ...(req.query?.brand && {
            brand: req.query.brand,
          }),
          ...(req.query?.model && {
            model: req.query.model,
          }),
          ...(priceRange && {
            AND: [
              { hourly_price: { gte: Number(priceRange[0]) } },
              { hourly_price: { lte: Number(priceRange[1]) } },
            ],
          }),
        },
      });

      if (!data) {
        return res.status(404).send({ status: 'error', message: 'No cars found.' });
      }

      const formattedData = data.map((car: any) => {
        const obj = {
          ...car,
          path: `${BASE_URL}/uploads/cars/${car.path}`,
          liked: car?.likes?.some((i: any) => i.user_id === req.user.id),
          booked_till: car?.bookings?.[0]?.to_date ?? undefined,
        };
        delete obj.likes;

        return obj;
      });

      return res.send({ status: 'success', data: formattedData });
    }
  );

  fastify.get(
    '/brands',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      const data = await prismaClient.car.findMany({
        select: {
          brand: true,
        },
        where: {
          brand: { not: null },
        },
        distinct: ['brand'],
        orderBy: {
          brand: 'asc',
        },
      });

      const brandList = data.map(b => ({
        label: b.brand!,
        value: b.brand!,
      }));

      return res.send({ status: 'success', data: brandList });
    }
  );

  fastify.get<{
    Querystring: { brand: string };
  }>(
    '/models',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (
      req: FastifyRequest<{
        Querystring: { brand: string };
      }>,
      res: FastifyReply
    ) => {
      const data = await prismaClient.car.findMany({
        select: {
          model: true,
        },
        where: {
          brand: req.query.brand,
        },
        distinct: ['model'],
        orderBy: {
          model: 'asc',
        },
      });

      const modelList = data.map(m => ({
        label: m.model!,
        value: m.model!,
      }));

      return res.send({ status: 'success', data: modelList });
    }
  );

  fastify.get<{
    Params: { car_id: string };
  }>(
    '/:car_id',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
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
        path: `${BASE_URL}/uploads/cars/${data.path}`,
        liked: data.likes?.some((i: any) => i.user_id === req.user.id),
      };

      delete (formattedData as any).likes;

      return res.send({ status: 'success', data: formattedData });
    }
  );
}
