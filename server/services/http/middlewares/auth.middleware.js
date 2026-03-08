import { getAuth } from '@clerk/fastify';
import config from '../../../lib/config.js';

export default {
    /**
     * Decorate request with user authentication
     * @param {import('fastify').FastifyRequest} request
     * @param {import('fastify').FastifyReply} reply
     * @param {import('fastify').HookHandlerDoneFunction} done
     */
    verifyAuth(request, _, done) {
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
    },

    /**
     * Decorate request with optional user authentication
     * @param {import('fastify').FastifyRequest} request
     * @param {import('fastify').FastifyReply} reply
     * @param {import('fastify').HookHandlerDoneFunction} done
     */
    verifyOptionalAuth(request, _, done) {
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
    },
};
