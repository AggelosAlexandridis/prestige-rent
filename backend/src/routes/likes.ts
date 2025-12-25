import { FastifyInstance } from 'fastify';
import { PrismaClient } from '../../generated/prisma';

const prisma = new PrismaClient();

export default async function likes(fastify: FastifyInstance) {
  fastify.get('/', { preHandler: [fastify.authenticate] }, async (req, res) => {
    const data = await prisma.car.findMany({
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
      const obj = { ...car, path: `http://localhost:4567/uploads/${car.path}`, liked: true };
      delete obj.likes;

      return obj;
    });

    return res.send({ status: 'success', data: formattedData });
  });

  fastify.post('/', { preHandler: [fastify.authenticate] }, async (req, res) => {
    const data = await prisma.likes.upsert({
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
  });

  fastify.delete('/', { preHandler: [fastify.authenticate] }, async (req: any, reply) => {
    const carId = Number(req.query?.car_id);

    if (!carId) {
      return reply.code(400).send({ message: 'Invalid car id' });
    }

    await prisma.likes.update({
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

    return reply.code(204).send();
  });
}
