import chatService from '../../chat.service.js';
import messageService from '../../message.service.js';
import ollama from '../../../lib/ollama.js';
import logger from '../../../lib/logger.js';

/**
 * Register all chat related API routes
 * @version 1
 * @type {import('fastify').FastifyPluginCallback}
 * @returns {void}
 */
export default function chatApiRoutes_v1(instance, options, done) {
    instance.route({
        method: 'GET',
        url: '/',
        preHandler: instance.auth,
        schema: {
            querystring: {
                type: 'object',
                additionalProperties: true,
                properties: {
                    search: { type: 'string', default: '' },
                },
            },
        },
        async handler(request, reply) {
            try {
                const userId = request.requestContext.get('userId');
                const limit = request.requestContext.get('pageLimit');
                const offset = request.requestContext.get('pageOffset');
                const search = request.query.search || '';

                const chats = await chatService.findByUserId(userId, {
                    limit,
                    offset,
                    search,
                });
                return reply.send(chats);
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                return reply.status(500).send({ error: 'Unable to fetch chats' });
            }
        },
    });

    instance.route({
        method: 'GET',
        url: '/:chatId',
        preHandler: instance.auth,
        async handler(request, reply) {
            try {
                const chatId = String(request.params.chatId);
                const chat = await chatService.get(chatId);

                if (chat) {
                    return reply.send(chat);
                } else {
                    return reply.status(404).send({ error: 'Chat not found' });
                }
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                return reply.status(500).send({ error: 'Unable to get chat information' });
            }
        },
    });

    instance.route({
        method: 'GET',
        url: '/:chatId/messages',
        preHandler: instance.auth,
        async handler(request, reply) {
            try {
                const chatId = String(request.params.chatId);
                const limit = request.requestContext.get('pageLimit') || 20;
                const messages = await messageService.findByChatId(chatId, limit);
                return reply.send(messages);
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                return reply.status(500).send({ error: 'Internal server error' });
            }
        },
    });

    instance.route({
        method: 'GET',
        url: '/:chatId/messages/:messageId',
        preHandler: instance.auth,
        async handler(request, reply) {
            try {
                const chatId = String(request.params.chatId);
                const messageId = String(request.params.messageId);
                const message = await messageService.get(messageId);

                if (message && message.chatId === chatId) {
                    return reply.send(message);
                } else {
                    return reply.status(404).send({ error: 'Message not found' });
                }
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                return reply.status(500).send({ error: 'Internal server error' });
            }
        },
    });

    instance.route({
        method: 'POST',
        url: '/',
        preHandler: instance.auth,
        schema: {
            body: {
                type: 'object',
                required: ['name'],
                properties: {
                    name: { type: 'string', minLength: 1, maxLength: 100 },
                },
            },
        },
        async handler(request, reply) {
            try {
                const name = request.body.name;
                const userId = request.requestContext.get('userId');
                const chat = await chatService.create(name, userId);
                return reply.send(chat);
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                return reply.status(500).send({ error: 'Internal server error' });
            }
        },
    });

    instance.route({
        method: 'POST',
        url: '/:chatId/messages',
        preHandler: instance.authOptional,
        schema: {
            body: {
                type: 'object',
                required: ['modelId', 'content'],
                properties: {
                    type: { type: 'string', enum: ['text'], default: 'text' },
                    modelId: { type: 'string', minLength: 2, maxLength: 30 },
                    content: { type: 'string', minLength: 1 },
                },
            },
        },
        async handler(request, reply) {
            const chatId = String(request.params.chatId);

            /** @type {string} */
            const userId = request.requestContext.get('userId');

            /**
             * Message type - currently only 'text' is supported
             * @type {string}
             */
            const paramMessageType = request.body.type;

            /** @type {string} */
            const paramModelId = request.body.modelId;

            /** @type {string} */
            const paramMessageContent = request.body.content;

            /** @type {string} */
            let userMessageId;

            // Set headers for streaming response
            reply.header('content-type', 'text/event-stream');
            reply.header('cache-control', 'no-cache');
            reply.raw.flushHeaders();

            /**
             * Helper function to send data chunks to the client
             * @param {string} type - The type of message to send
             * @param {Object} payload - The payload to send
             * @returns {void}
             */
            function writeData(type, payload = {}) {
                const _raw = {
                    type,
                    data: payload,
                };
                reply.raw.write(`data: ${JSON.stringify(_raw)}\n\n`);
            }

            /**
             * Helper function to send error messages to the client
             * @param {string} message - The error message to send
             * @returns {void}
             */
            function writeError(message) {
                writeData('error', { message });
                reply.raw.end();
            }

            // Initialize chat session
            try {
                const chatExists = await chatService.exists(chatId);
                let _chatInfo;

                if (chatExists) {
                    // Update last message timestamp for existing chat
                    _chatInfo = await chatService.updateLastMessageAt(chatId);
                } else {
                    // Create new chat
                    _chatInfo = await chatService.createWithId(chatId, paramMessageContent, userId || null);
                }

                if (_chatInfo) {
                    writeData('chat_info', _chatInfo);
                }
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                return writeError('Unable to save chat information');
            }

            try {
                // Save the user message to the database
                const _userMessage = await messageService.create({
                    chatId,
                    type: paramMessageType,
                    role: 'user',
                    modelId: paramModelId,
                    userId: userId || null,
                    content: paramMessageContent,
                    tokenCount: null,
                });

                userMessageId = _userMessage ? _userMessage.id : null;
                writeData('user_message', _userMessage);
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                // Don't fail the entire request if message saving fails
            }

            // Prepare for streaming chat response
            try {
                let fullContent = '';
                let tokenCount = 0;

                // Get chat context for the model
                const chatContext = await chatService.findContext(chatId, 20);

                // Request the streaming chat response
                const stream = await ollama.chat({
                    model: paramModelId,
                    messages: chatContext,
                    stream: true,
                });

                // Process streaming response chunks
                for await (const _chunk of stream) {
                    const chunk = {
                        content: '',
                        isDone: _chunk.done,
                    };

                    if (_chunk.message) {
                        chunk.content = _chunk.message.content || '';
                        // chunk.message.content contains incremental text
                        fullContent += _chunk.message.content || '';
                        tokenCount += 1;
                    }

                    // Send chunk to client
                    writeData('response_chunk', chunk);
                }

                // Save the complete message
                const _messageInfo = await messageService.create({
                    type: paramMessageType,
                    role: 'assistant',
                    modelId: paramModelId,
                    chatId,
                    userId: userId || null,
                    lastMessageId: userMessageId,
                    content: fullContent,
                    tokenCount,
                });

                if (_messageInfo) {
                    writeData('response_complete', _messageInfo);
                }

                // Close the stream
                reply.raw.end();
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                return writeError('An error occurred during chat streaming');
            }
        },
    });

    instance.route({
        method: 'PUT',
        url: '/:chatId',
        preHandler: instance.auth,
        schema: {
            body: {
                type: 'object',
                required: ['name'],
                properties: {
                    name: {
                        type: 'string',
                        maxLength: 100,
                    },
                },
            },
        },
        async handler(request, reply) {
            const chatId = String(request.params.chatId);
            const userId = String(request.requestContext.get('userId'));
            const newName = String(request.body.name);

            try {
                const isOwner = await chatService.checkOwnership(chatId, userId);

                if (isOwner) {
                    const updatedChat = await chatService.updateName(chatId, newName);
                    reply.send(updatedChat);
                } else {
                    return reply.code(403).send({ error: 'You are not authorized to update this chat' });
                }
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                reply.code(500).send({ error: 'An error occurred while updating the chat' });
            }
        },
    });

    instance.route({
        method: 'DELETE',
        url: '/:chatId',
        preHandler: instance.auth,
        async handler(request, reply) {
            const chatId = String(request.params.chatId);
            const userId = String(request.requestContext.get('userId'));

            try {
                const isOwner = await chatService.checkOwnership(chatId, userId);

                if (isOwner) {
                    await chatService.delete(chatId);
                    reply.status(200).send({ chatId });
                } else {
                    return reply.code(403).send({ error: 'You are not authorized to delete this chat' });
                }
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                reply.code(500).send({ error: 'An error occurred while deleting the chat' });
            }
        },
    });

    done();
}
