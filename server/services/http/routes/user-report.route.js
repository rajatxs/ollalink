import userReportService from '../../../services/user-report.service.js';
import logger from '../../../lib/logger.js';

/**
 * Register all user report related API routes
 * @version 1
 * @type {import('fastify').FastifyPluginCallback}
 * @returns {void}
 */
export default function userReportApiRoutes_v1(instance, _, done) {
    instance.route({
        method: 'POST',
        url: '/',
        preHandler: instance.auth([instance['verifyAuth']]),
        schema: {
            body: {
                type: 'object',
                required: ['section', 'reason', 'refId'],
                properties: {
                    section: { type: 'string', enum: ['chat', 'message'], default: 'chat' },
                    reason: { type: 'string', default: 'Something else', minLength: 2, maxLength: 100 },
                    notes: { type: 'string', default: '', maxLength: 500 },
                    refId: { type: 'string', format: 'uuid' },
                },
            },
        },
        async handler(request, reply) {
            try {
                const userId = request.requestContext.get('userId');
                const report = await userReportService.create(userId, request.body);
                return reply.status(201).send(report);
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'user-report:route',
                    message: error.message,
                });
                return reply.status(500).send({
                    error: 'Failed to create user report',
                });
            }
        },
    });
    done();
}
