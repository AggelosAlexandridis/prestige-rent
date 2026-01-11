import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { prismaClient } from '../../utils/db';
import { allowRoles } from '../../utils/authorize';

export default async function bookings(fastify: FastifyInstance) {
  fastify.get(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      const data = await prismaClient.bookings.findMany({
        where: {
          user_id: req.user.id,
          deleted: false,
        },
      });

      if (!data) {
        return res.status(404).send({ status: 'error', message: 'No bookings found.' });
      }

      return res.send({ status: 'success', data });
    }
  );

  fastify.get<{
    Params: { booking_id: string };
  }>(
    '/:booking_id',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest<{ Params: { booking_id: string } }>, res: FastifyReply) => {
      const data = await prismaClient.bookings.findUnique({
        where: {
          id: Number(req.params?.booking_id),
          user_id: req.user.id,
          deleted: false,
        },
      });

      if (!data) {
        return res.status(404).send({ status: 'error', message: 'Car not found.' });
      }

      return res.send({ status: 'success', data });
    }
  );

  fastify.post<{
    Querystring: { car_id: string };
    Body: {
      from_date: string;
      to_date: string;
      price: number;
    };
  }>(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (
      req: FastifyRequest<{
        Querystring: { car_id: string };
        Body: {
          from_date: string;
          to_date: string;
          price: number;
        };
      }>,
      res: FastifyReply
    ) => {
      const exists = await prismaClient.bookings.findMany({
        where: {
          car_id: Number(req.query?.car_id),
          AND: [
            {
              from_date: {
                lt: new Date(req.body?.to_date),
              },
            },
            {
              to_date: {
                gt: new Date(req.body?.from_date),
              },
            },
          ],
          deleted: false,
        },
      });

      if (exists?.length > 0) {
        return res.status(409).send({ status: 'error', message: 'Car already booked.' });
      }

      const data = await prismaClient.bookings.create({
        data: {
          from_date: new Date(req.body?.from_date),
          to_date: new Date(req.body?.to_date),
          booking_price: Number(req.body?.price),
          car_id: Number(req.query?.car_id),
          user_id: Number(req.user.id),
        },
      });

      await prismaClient.car.update({
        where: {
          id: Number(req.query?.car_id),
          deleted: false,
        },
        data: {
          available: false,
        },
      });

      return res.send({ status: 'success', data });
    }
  );
}
