import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { pipeline } from 'stream/promises';
import { createWriteStream } from 'fs';
import { randomBytes } from 'crypto';
import path from 'path';
import { BASE_URL } from '../utils/db';
import fs from 'fs/promises';

const allowRoles = (roles: string[]) => {
  return async (req: FastifyRequest, res: FastifyReply) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).send({ status: 'error', message: 'Forbidden' });
    }
  };
};

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export async function handleImageUpload(req: FastifyRequest, res: FastifyReply, folder: string) {
  const data = await req.file();

  if (!data) {
    return res.code(400).send({ error: 'No file uploaded' });
  }

  if (!allowedMimeTypes.includes(data.mimetype)) {
    return res.code(400).send({ error: 'Invalid file type. Only images allowed.' });
  }

  const uploadsDir = path.join(process.cwd(), 'uploads', folder);
  await fs.mkdir(uploadsDir, { recursive: true });

  const ext = path.extname(data.filename);
  const filename = `${randomBytes(16).toString('hex')}${ext}`;
  const filepath = path.join(uploadsDir, filename);

  await pipeline(data.file, createWriteStream(filepath));

  return res.send({
    path: `${BASE_URL}/uploads/${folder}/${filename}`,
  });
}

export default async function uploadRoutes(fastify: FastifyInstance) {
  fastify.post(
    '/cars',
    { preHandler: [fastify.authenticate, allowRoles(['admin'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      await handleImageUpload(req, res, 'cars');
    }
  );

  fastify.post(
    '/pfp',
    { preHandler: [fastify.authenticate, allowRoles(['admin'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      await handleImageUpload(req, res, 'pfp');
    }
  );
}
