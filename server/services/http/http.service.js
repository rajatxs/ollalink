import Fastify from 'fastify';
import FastifyStatic from '@fastify/static';
import FastifyCORS from '@fastify/cors';
import FastifyAuth from '@fastify/auth';
import FastifyRequestContext from '@fastify/request-context';
import { clerkPlugin } from '@clerk/fastify';
import config from '../../lib/config.js';
import logger from '../../lib/logger.js';
import authMiddlewares from './middlewares/auth.middleware.js';
import modelsApiRoutes_v1 from './routes/models.route.js';
import chatApiRoutes_v1 from './routes/chat.route.js';
import userApiRoutes_v1 from './routes/user.route.js';
import memoryApiRoutes_v1 from './routes/memory.route.js';
import userReportApiRoutes_v1 from './routes/user-report.route.js';

/** @type {import('fastify').FastifyInstance} */
var instance;

export default {
    /**
     * Starts new server instance with provided configuration
     * @returns {Promise<string>}
     */
    async start() {
        /** @type {string} */
        let url;

        if (instance) {
            return;
        }

        instance = Fastify({
            logger: false,
        });

        instance.register(FastifyStatic, {
            root: config.publicDir,
            prefix: '/',
            wildcard: false,
        });

        instance.register(clerkPlugin, {
            secretKey: config.clerkSecretKey,
            publishableKey: config.clerkPublishableKey,
        });

        instance.register(FastifyCORS, {
            origin: ['*'],
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'HEAD', 'OPTIONS', 'DELETE'],
            allowedHeaders: ['Accept', 'Content-Type', 'Authorization', 'X-Api-Key', 'X-User-Id', 'X-Request-Id'],
        });

        instance.register(FastifyAuth, { defaultRelation: 'and' });
        instance.register(FastifyRequestContext, {
            hook: 'preValidation',
            defaultStoreValues: {
                pageIndex: 1,
                pageLimit: 25,
                pageOffset: 0,
                userId: '',
            },
        });

        // Decorate request with user authentication
        instance.decorate('verifyAuth', authMiddlewares.verifyAuth);

        // Decorate request with optional user authentication
        instance.decorate('verifyOptionalAuth', authMiddlewares.verifyOptionalAuth);

        // TODO: Move chatOwner middleware to chat.middleware.js file
        // Decorate request with chat ownership
        instance.decorate('chatOwner', async function (request, _, done) {
            const chatId = String(request.params.chatId);
            const userId = String(request.requestContext.get('userId'));

            try {
                const isOwner = await chatService.checkOwnership(chatId, userId);

                if (isOwner) {
                    done();
                } else {
                    done(new Error('Unauthorized'));
                }
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                done(new Error('Unauthorized'));
            }
        });

        instance.route({
            method: 'GET',
            url: '/api/v1/ping',
            handler(req, reply) {
                return reply.status(200).send({
                    message: 'Pong!',
                });
            },
        });

        instance.addHook('preHandler', function (request, _, done) {
            const page = Number(request.query.page) || 1;
            const limit = Number(request.query.limit) || 20;
            const offset = (page - 1) * limit;

            request.requestContext.set('pageIndex', page);
            request.requestContext.set('pageLimit', limit);
            request.requestContext.set('pageOffset', offset);
            done();
        });

        instance.register(modelsApiRoutes_v1, { prefix: '/api/v1/models' });
        instance.register(chatApiRoutes_v1, { prefix: '/api/v1/chat' });
        instance.register(userApiRoutes_v1, { prefix: '/api/v1/user' });
        instance.register(memoryApiRoutes_v1, { prefix: '/api/v1/memory' });
        instance.register(userReportApiRoutes_v1, { prefix: '/api/v1/user-report' });

        instance.setNotFoundHandler(function (request, reply) {
            if (request.raw.url.startsWith('/api')) {
                reply.code(404).send({ error: 'Not Found' });
            } else {
                // Serve the React index.html
                reply.type('text/html').sendFile('index.html');
            }
        });

        url = await instance.listen({
            host: config.hostname,
            port: config.port,
        });

        logger.log({
            level: 'info',
            label: 'server',
            message: `running at ${url}`,
        });
        return url;
    },

    /**
     * Stops active server instance
     * @returns {Promise<void>}
     */
    async stop() {
        if (!instance) {
            return;
        }

        await instance.close();
        instance = null;
        logger.log({
            level: 'info',
            label: 'server',
            message: `stopped`,
        });
    },
};
