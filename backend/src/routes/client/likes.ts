import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { BASE_URL, prismaClient } from '../../utils/db';
import { allowRoles } from '../../utils/authorize';

interface CarType {
  search?: string;
  brand?: string;
  model?: string;
  price_range?: [number, number];
  horsepower?: [number, number];
  fuel_types?: string[];
  categories?: string[];
  colors?: string[];
  aspirations?: string[];
  millage_from?: number;
  millage_to?: number;
  displacement_from?: number;
  displacement_to?: number;
}

export default async function likes(fastify: FastifyInstance) {
  fastify.get<{ Querystring: CarType }>(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest<{ Querystring: CarType }>, res: FastifyReply) => {
      // @ts-ignore
      const priceRange = req.query?.price_range || req.query?.['price_range[]'];
      // @ts-ignore
      const horsepower = req.query?.horsepower || req.query?.['horsepower[]'];
      // @ts-ignore
      const fuel_types = req.query?.fuel_types || req.query?.['fuel_types[]'];
      // @ts-ignore
      const categories = req.query?.categories || req.query?.['categories[]'];
      // @ts-ignore
      const aspirations = req.query?.aspirations || req.query?.['aspirations[]'];
      // @ts-ignore
      const colors = req.query?.colors || req.query?.['colors[]'];

      const data = await prismaClient.car.findMany({
        include: {
          likes: {
            where: {
              deleted: false,
              user_id: req.user.id,
            },
          },
          fuel_types: true,
          categories: true,
        },
        where: {
          deleted: false,
          likes: {
            some: {
              deleted: false,
              user_id: req.user.id,
            },
          },
          ...(req.query?.search && {
            OR: [
              { brand: { contains: req.query.search } },
              { model: { contains: req.query.search } },
            ],
          }),
          ...(req.query?.brand && { brand: req.query.brand }),
          ...(req.query?.model && { model: req.query.model }),
          ...(priceRange?.length > 0 && {
            AND: [
              { hourly_price: { gte: Number(priceRange[0]) } },
              { hourly_price: { lte: Number(priceRange[1]) } },
            ],
          }),
          ...(fuel_types?.length > 0 && {
            fuel_types: {
              some: {
                fuel_type: { in: Array.isArray(fuel_types) ? fuel_types : [fuel_types] },
              },
            },
          }),
          ...(categories?.length > 0 && {
            categories: {
              some: {
                category: { in: Array.isArray(categories) ? categories : [categories] },
              },
            },
          }),
          ...(colors?.length && {
            color: { in: Array.isArray(colors) ? colors : [colors] },
          }),
          ...(aspirations?.length && {
            aspiration: { in: Array.isArray(aspirations) ? aspirations : [aspirations] },
          }),
          ...(req.query?.millage_from && {
            millage: { gte: Number(req.query.millage_from) },
          }),
          ...(req.query?.millage_to && {
            millage: { lte: Number(req.query.millage_to) },
          }),
          ...(req.query?.displacement_from && {
            displacement: { gte: Number(req.query.displacement_from) },
          }),
          ...(req.query?.displacement_to && {
            displacement: { lte: Number(req.query.displacement_to) },
          }),
          ...(horsepower?.length > 0 && {
            AND: [
              { horsepower: { gte: Number(horsepower[0]) } },
              { horsepower: { lte: Number(horsepower[1]) } },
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
          liked: true,
        };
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
