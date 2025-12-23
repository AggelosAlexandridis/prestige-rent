import {FastifyInstance} from 'fastify'
import {PrismaClient} from '../../generated/prisma'
import bcrypt from 'bcrypt';
import {v4 as uuidv4} from "uuid";

const prisma = new PrismaClient();

export default async function globalRoutes(fastify: FastifyInstance) {
    fastify.post("/register", async (req, res) => {
        console.log("BODY", req.body);

        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    {email: req.body?.email},
                    {username: req.body?.username}
                ]
            },
        })

        if(user) {
            return res.status(400).send({status: 'error', message: 'User already exists'});
        }

        const token = uuidv4();
        const hashedPasswd = await bcrypt.hash(req.body?.password, 12);

        const newUser = await prisma.user.create({
            data: {
                email: req.body?.email,
                username: req.body?.username,
                password: hashedPasswd,
                token
            }
        })

        if(newUser) {
            return res.send({status: 'ok'})
        }
        return res.status(500).send({status: 'error', message: 'Error creating user'});
    })

    fastify.post("/login", async (req, res) => {
        console.log("BODY", req.body);

        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    {email: req.body?.emailOrUsername},
                    {username: req.body?.emailOrUsername}
                ]
            },
        })

        console.log(user);
        if(!user){
            return res.status(404).send({status: 'error', message: 'User Not Found'});
        }

        if(await bcrypt.compare(req.body?.password, user.password)){
            console.log(user.token);
            return res.send({status: 'ok', token: user.token});
        }

        return res.status(401).send({status: 'error', message: 'Wrong Password'});
    })

    fastify.post("/logout", async (req, res) => {
        const authHeader = req.headers.authorization;
        console.log("H", req.headers);

        if (!authHeader) {
            return res.status(401).send({ status: 'error', message: 'No token provided' });
        }

        const token = authHeader.replace('Bearer ', '');

        const user = await prisma.user.findFirst({
            where: { token },
        });

        if (!user) {
            return res.status(204).send();
        }

        await prisma.user.update({
            where: { id: user.id },
            data: { token: uuidv4() },
        });

        return res.status(204).send();
    })
}