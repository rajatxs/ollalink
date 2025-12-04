import ollama from '../../../lib/ollama.js';

/**
 * Register all generate related API routes
 * @version 1
 * @type {import('fastify').FastifyPluginCallback}
 * @returns {void}
 */
export default function generateApiRoutes_v1(instance, options, done) {
    instance.route({
        method: 'POST',
        url: '/',
        schema: {
            body: {
                type: 'object',
                required: ['model', 'messages'],
                properties: {
                    model: { type: 'string' },
                    chatId: { type: 'string' },
                    messages: {
                        type: 'array',
                        items: {
                            type: 'object',
                            required: ['role', 'content'],
                            properties: {
                                role: { type: 'string' },
                                content: { type: 'string' },
                            },
                        },
                    },
                },
            },
        },
        async handler(req, reply) {
            const { messages, model, chatId } = req.body;
            let fullContent = '';

            // Set headers for streaming response
            reply.header('Content-Type', 'text/event-stream');
            reply.header('Cache-Control', 'no-cache');
            reply.raw.flushHeaders();

            try {
                // Request the streaming chat response
                const stream = await ollama.chat({
                    model,
                    messages,
                    stream: true,
                });

                for await (const _chunk of stream) {
                    // chunk.message.content contains incremental text
                    const chunk = {
                        ..._chunk,
                        messageId: '123',
                    };

                    if (_chunk.message) {
                        fullContent += chunk.message.content || '';
                    }

                    // Send chunk to client
                    reply.raw.write(`data: ${JSON.stringify(chunk)}\n\n`);
                }

                // Close the stream
                reply.raw.end();
            } catch (error) {
                console.error(error);
            }
        },
    });

    done();
}
