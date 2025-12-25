import {FastifyInstance} from 'fastify'
import {PrismaClient} from '../../generated/prisma'

const prisma = new PrismaClient();

export default async function account(fastify: FastifyInstance) {
    fastify.get("/", {preHandler: [fastify.authenticate]}, async (req, res) => {
        const data = await prisma.user.findFirst({
            select: {
                id: true,
                email: true,
                username: true,
            },
            where: {
                id: req.user?.id
            }
        })

        if(!data){
            return res.status(404).send({status: 'error', message: 'User does not exist'});
        }

        return res.send({status: 'success', data})
    })
};