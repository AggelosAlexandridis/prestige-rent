import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { allowRoles } from '../../utils/authorize';
import { prismaClient } from '../../utils/db';

export default async function cards(fastify: FastifyInstance) {
  fastify.get(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      const data = await prismaClient.cards.findMany({
        where: {
          deleted: false,
          user_id: req.user.id,
        },
      });

      return res.send({ status: 'ok', data });
    }
  );

  fastify.get<{ Params: { card_id: number } }>(
    '/:card_id',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest<{ Params: { card_id: number } }>, res: FastifyReply) => {
      const data = await prismaClient.cards.findMany({
        where: {
          deleted: false,
          user_id: req.user.id,
          id: Number(req.params.card_id),
        },
      });

      return res.send({ status: 'ok', data });
    }
  );

  interface BodyType {
    card_holder_name: string;
    card_number: string;
    cvv: string;
    expiry_month: string | number;
    expiry_year: string | number;
    billing_address?: string;
    billing_city?: string;
    billing_zip?: string;
    billing_country?: string;
    is_default?: boolean;
  }

  fastify.post<{ Body: BodyType }>(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest<{ Body: BodyType }>, res: FastifyReply) => {
      const lastFour = req.body.card_number.slice(-4);

      const data = await prismaClient.cards.create({
        data: {
          user_id: req.user.id,
          card_holder_name: req.body.card_holder_name,
          card_number: req.body.card_number,
          cvv: req.body.cvv,
          expiry_month: Number(req.body.expiry_month),
          expiry_year: Number(req.body.expiry_year),
          last_four_digits: lastFour,
          billing_address: req.body.billing_address,
          billing_city: req.body.billing_city,
          billing_zip: req.body.billing_zip,
          billing_country: req.body.billing_country,
          is_default: req.body.is_default ?? false,
        },
      });

      return res.send({ status: 'ok', data });
    }
  );

  fastify.put<{ Params: { card_id: number }; Body: BodyType }>(
    '/:card_id',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (
      req: FastifyRequest<{ Params: { card_id: number }; Body: BodyType }>,
      res: FastifyReply
    ) => {
      const lastFour = req.body.card_number.slice(-4);

      const data = await prismaClient.cards.update({
        data: {
          card_holder_name: req.body.card_holder_name,
          card_number: req.body.card_number,
          cvv: req.body.cvv,
          expiry_month: Number(req.body.expiry_month),
          expiry_year: Number(req.body.expiry_year),
          last_four_digits: lastFour,
          billing_address: req.body.billing_address,
          billing_city: req.body.billing_city,
          billing_zip: req.body.billing_zip,
          billing_country: req.body.billing_country,
          is_default: req.body.is_default ?? false,
        },
        where: {
          id: Number(req.params.card_id),
          user_id: req.user.id,
        },
      });

      return res.send({ status: 'ok', data });
    }
  );

  fastify.delete<{ Params: { card_id: number } }>(
    '/:card_id',
    { preHandler: [fastify.authenticate, allowRoles(['admin', 'client'])] },
    async (req: FastifyRequest<{ Params: { card_id: number } }>, res: FastifyReply) => {
      await prismaClient.cards.update({
        data: {
          deleted: true,
          deleted_date: new Date(),
        },
        where: {
          id: Number(req.params.card_id),
          user_id: req.user.id,
        },
      });

      return res.send({ status: 'ok' });
    }
  );
}
