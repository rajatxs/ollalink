import memoryService from '../../memory.service.js';
import logger from '../../../lib/logger.js';

export default function memoryApiRoutes_v1(instance, options, done) {
    instance.route({
        method: 'GET',
        url: '/',
        preHandler: instance.auth([instance['verifyAuth']]),
        async handler(request, reply) {
            try {
                const userId = request.requestContext.get('userId');
                const memories = await memoryService.getByUser(userId);
                return reply.send(memories);
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'memory:route',
                    message: error.message,
                });
                return reply.status(500).send({ error: 'Unable to get memories' });
            }
        },
    });

    instance.route({
        method: 'POST',
        url: '/',
        preHandler: instance.auth([instance['verifyAuth']]),
        schema: {
            body: {
                type: 'object',
                required: ['content'],
                additionalProperties: false,
                properties: {
                    role: { type: 'string', enum: ['user', 'assistant', 'system'], default: 'user' },
                    content: { type: 'string', minLength: 1 },
                },
            },
        },
        async handler(request, reply) {
            try {
                const userId = request.requestContext.get('userId');
                const { role, content } = request.body;
                const memory = await memoryService.create(userId, role, content);
                return reply.status(201).send(memory);
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'memory:route',
                    message: error.message,
                });
                return reply.status(500).send({ error: 'Unable to add memory' });
            }
        },
    });

    instance.route({
        method: 'DELETE',
        url: '/:id',
        preHandler: instance.auth([instance['verifyAuth']]),
        async handler(request, reply) {
            try {
                const userId = request.requestContext.get('userId');
                const memoryId = request.params.id;
                await memoryService.delete(memoryId, userId);
                return reply.status(200).send({ id: memoryId, success: true, message: 'Memory deleted successfully' });
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'memory:route',
                    message: error.message,
                });
                return reply.status(500).send({ error: 'Unable to delete memory' });
            }
        },
    });

    done();
}
