import { FastifyInstance } from 'fastify';
import { PrismaClient } from '../../generated/prisma';

const prisma = new PrismaClient();

export default async function cars(fastify: FastifyInstance) {
  fastify.get('/', { preHandler: [fastify.authenticate] }, async (req, res) => {
    const data = await prisma.car.findMany({
      include: {
        likes: {
          where: {
            deleted: false,
          },
        },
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
        liked: car?.likes?.filter((i: any) => i.user_id === req.user.id).length > 0,
      };
      delete obj.likes;

      return obj;
    });

    return res.send({ status: 'success', data: formattedData });
  });
}
