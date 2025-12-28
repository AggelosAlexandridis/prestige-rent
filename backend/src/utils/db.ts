import { PrismaClient } from '../../generated/prisma';

export const prismaClient = new PrismaClient();
export const BASE_URL = process.env.API_BASE_URL?.replace(/\/$/, '');
