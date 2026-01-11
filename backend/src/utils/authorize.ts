import { FastifyReply, FastifyRequest } from 'fastify';

export const allowRoles =
  (roles: Array<'admin' | 'client'>) => async (req: FastifyRequest, res: FastifyReply) => {
    if (!req.user) {
      res.status(401).send({ message: 'Unauthorized' });
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).send({ message: 'Forbidden' });
    }
  };