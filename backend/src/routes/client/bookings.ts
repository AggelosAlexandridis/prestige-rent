import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { BASE_URL, prismaClient } from '../../utils/db';
import { allowRoles } from '../../utils/authorize';

export default async function bookings(fastify: FastifyInstance) {
  fastify.get(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      const booking = await prismaClient.bookings.findMany({
        include: {
          car: true,
          transaction: true,
        },
        where: {
          user_id: req.user.id,
          deleted: false,
          car: {
            deleted: false,
          },
        },
      });

      if (!booking) {
        return res.status(404).send({ status: 'error', message: 'No bookings found.' });
      }

      const data = booking?.map((i: any) => ({
        id: i.id,
        from_date: i.from_date,
        to_date: i.to_date,
        title: `${i?.car?.brand} ${i?.car?.model}, ${i?.car?.year}`,
        price: i.booking_price,
      }));

      return res.send({ status: 'success', data });
    }
  );

  fastify.get<{
    Params: { booking_id: number };
  }>(
    '/:booking_id',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest<{ Params: { booking_id: number } }>, res: FastifyReply) => {
      const data = await prismaClient.bookings.findUnique({
        include: {
          car: true,
        },
        where: {
          id: Number(req.params?.booking_id),
          user_id: req.user.id,
          deleted: false,
          car: {
            deleted: false,
          },
        },
      });

      if (!data) {
        return res.status(404).send({ status: 'error', message: 'Car not found.' });
      }

      const bookingData = {
        ...data,
        car: {
          ...data.car,
          path: `${BASE_URL}/uploads/cars/${data?.car?.path}`,
        },
      };

      return res.send({ status: 'success', data: bookingData });
    }
  );

  fastify.post<{
    Querystring: { car_id: string };
    Body: {
      from_date: string;
      to_date: string;
      price: number;
      dropoff_location: any;
      pickup_location: any;
      card_id: number;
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
          dropoff_location: any;
          pickup_location: any;
          card_id: number;
        };
      }>,
      res: FastifyReply
    ) => {
      await prismaClient.$transaction(async tx => {
        const exists = await tx.bookings.findMany({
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

        const transaction = await tx.transactions.create({
          data: {
            card_id: Number(req.body.card_id),
            date: new Date(),
            user_id: req.user.id,
            price: Number(req.body.price),
          },
        });

        if (!transaction) {
          return res.status(500).send({ status: 'error', message: 'Internal error' });
        }

        const data = await tx.bookings.create({
          data: {
            from_date: new Date(req.body?.from_date),
            to_date: new Date(req.body?.to_date),
            booking_price: Number(req.body?.price),
            car_id: Number(req.query?.car_id),
            user_id: Number(req.user.id),
            pickup_location: req.body?.pickup_location,
            dropoff_location: req.body?.dropoff_location,
            transaction_id: transaction?.id,
          },
        });

        await tx.car.update({
          where: {
            id: Number(req.query?.car_id),
            deleted: false,
          },
          data: {
            available: false,
          },
        });

        return res.send({ status: 'success', data });
      });
      return res.status(500).send({ status: 'error', message: 'Internal Error' });
    }
  );
}
