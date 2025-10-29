import Fastify from "fastify"
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import userRoutes from "./routes/userRoutes";

async function startServer() {
    const fastify = Fastify({logger: true});

    await fastify.register(cors, {origin: '*', credentials: true});
    await fastify.register(jwt, {secret: process.env.JWT_SECRET || 'su5afub@r14141!!asd'});

    // Middleware
    fastify.decorate('authenticate', async (req: any, res: any) => {
        try {
            await req.jwtVerify();
        } catch (err) {
            res.send(err);
        }
    })

    // Routes
    await fastify.register(userRoutes, {prefix: '/api/users'});

    fastify.ready(err => {
        if (err) throw err;
        console.log("Registered routes:");
        fastify.printRoutes();
    });


    // Start
    fastify.listen({port: 4567}, (err, address) => {
        if (err) throw err;
        console.log("Server listening on", address);
    });
}

startServer();