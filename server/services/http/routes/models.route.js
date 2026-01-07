import modelService from '../../../services/model.service.js';

/**
 * Register all models related API routes
 * @version 1
 * @type {import('fastify').FastifyPluginCallback}
 * @returns {void}
 */
export default function modelsApiRoutes_v1(instance, options, done) {
    instance.route({
        method: 'GET',
        url: '/',
        async handler(req, reply) {
            try {
                const models = await modelService.getEnabled();
                return reply.status(200).send(models);
            } catch (error) {
                console.error(error);
                return reply.status(500).send({
                    message: 'Internal Server Error',
                });
            }
        },
    });

    instance.route({
        method: 'GET',
        url: '/:id',
        async handler(req, reply) {
            try {
                const modelId = req.params.id;
                const model = await modelService.getById(modelId);

                if (model) {
                    return reply.status(200).send(model);
                } else {
                    return reply.status(404).send({
                        message: 'Model not found',
                    });
                }
            } catch (error) {
                console.error(error);
                return reply.status(500).send({
                    message: 'Internal Server Error',
                });
            }
        },
    });

    done();
}
