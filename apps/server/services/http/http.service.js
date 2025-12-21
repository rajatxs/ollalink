import Fastify from 'fastify';
import FastifyStatic from '@fastify/static';
import FastifyCORS from '@fastify/cors';
import FastifyRequestContext from '@fastify/request-context';
import { clerkPlugin, getAuth } from '@clerk/fastify';
import config from '../../lib/config.js';
import logger from '../../lib/logger.js';
import modelsApiRoutes_v1 from './routes/models.route.js';
import generateApiRoutes_v1 from './routes/generate.route.js';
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
        instance.decorate('auth', function (request, _, done) {
            const { isAuthenticated, userId } = getAuth(request);

            if (isAuthenticated) {
                request.requestContext.set('userId', userId || '');
                done();
            } else if (config.isDev && request.headers['x-user-id']) {
                // Development override for testing
                const headerUserId = String(request.headers['x-user-id'] || '');
                request.requestContext.set('userId', headerUserId);
                done();
            } else {
                done(new Error('Unauthorized'));
            }
        });

        // Decorate request with optional user authentication
        instance.decorate('authOptional', function (request, _, done) {
            const { isAuthenticated, userId } = getAuth(request);

            if (isAuthenticated) {
                request.requestContext.set('userId', userId || '');
                done();
            } else if (config.isDev && request.headers['x-user-id']) {
                // Development override for testing - set user ID from header
                const headerUserId = String(request.headers['x-user-id'] || '');
                request.requestContext.set('userId', headerUserId);
                done();
            } else {
                done();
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
        instance.register(generateApiRoutes_v1, { prefix: '/api/v1/generate' });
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
