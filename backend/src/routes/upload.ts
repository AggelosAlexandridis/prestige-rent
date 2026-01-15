import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { pipeline } from 'stream/promises';
import { createWriteStream } from 'fs';
import { randomBytes } from 'crypto';
import path from 'path';
import { BASE_URL } from '../utils/db';

const allowRoles = (roles: string[]) => {
  return async (req: FastifyRequest, res: FastifyReply) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).send({ status: 'error', message: 'Forbidden' });
    }
  };
};

export default async function uploadRoutes(fastify: FastifyInstance) {
  const uploadsDir = path.join(process.cwd(), 'uploads');

  fastify.post(
    '/',
    { preHandler: [fastify.authenticate, allowRoles(['admin'])] },
    async (req: FastifyRequest, res: FastifyReply) => {
      try {
        const data = await req.file();

        if (!data) {
          return res.code(400).send({ error: 'No file uploaded' });
        }

        const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedMimeTypes.includes(data.mimetype)) {
          return res.code(400).send({ error: 'Invalid file type. Only images allowed.' });
        }

        const ext = path.extname(data.filename);
        const filename = `${randomBytes(16).toString('hex')}${ext}`;
        const filepath = path.join(uploadsDir, filename);

        await pipeline(data.file, createWriteStream(filepath));

        return res.send({
          path: `${BASE_URL}/uploads/${filename}`,
        });
      } catch (error) {
        console.error('Upload error:', error);
        return res.code(500).send({ error: 'Failed to upload file' });
      }
    }
  );
}
