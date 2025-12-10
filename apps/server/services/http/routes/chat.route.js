import { v4 as uuid } from 'uuid';
import { Chat } from '../../../models/Chat.js';
import { Message } from '../../../models/Message.js';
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
        preHandler: instance.authOptional,
        schema: {
            body: {
                type: 'object',
                required: ['content'],
                properties: {
                    content: { type: 'string', minLength: 1 },
                },
            },
        },
        async handler(request, reply) {
            /** @type {string} */
            const userId = request.requestContext.get('userId');
            const newChat = new Chat();

            newChat.id = uuid();
            newChat.name = chatService.extractTitleFromMessage(request.body.content);
            newChat.userId = userId;
            reply.send(newChat);

            try {
                await chatService.createWithId(newChat.id, newChat.name, newChat.userId);
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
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

            /** @type {string} */
            const paramModelId = request.body.modelId;

            const userMessage = new Message();
            const assistantMessage = new Message();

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

            userMessage.id = uuid();
            assistantMessage.id = uuid();

            // Prepare for streaming chat response
            try {
                userMessage.type = request.body.type;
                userMessage.role = 'user';
                userMessage.status = 'done';
                userMessage.modelId = paramModelId;
                userMessage.chatId = chatId;
                userMessage.userId = userId;
                userMessage.lastMessageId = '';
                userMessage.content = request.body.content;
                userMessage.tokenCount = 0;

                assistantMessage.type = request.body.type;
                assistantMessage.role = 'assistant';
                assistantMessage.status = 'processing';
                assistantMessage.modelId = paramModelId;
                assistantMessage.chatId = chatId;
                assistantMessage.userId = userId;
                assistantMessage.lastMessageId = userMessage.id;
                assistantMessage.content = '';
                assistantMessage.isDone = false;
                assistantMessage.tokenCount = 0;

                writeData('messages', [userMessage, assistantMessage]);

                await messageService.create(userMessage);
                await messageService.create(assistantMessage);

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
                    let token = '';

                    if (_chunk.message) {
                        token = _chunk.message.content || '';
                        assistantMessage.content += token;
                        assistantMessage.tokenCount += 1;
                    }

                    // Send chunk to client
                    writeData('response_chunk', {
                        content: token,
                        isDone: _chunk.done,
                    });
                }

                assistantMessage.status = 'done';
                assistantMessage.isDone = true;
                writeData('response_complete', assistantMessage);

                await messageService.update(assistantMessage.id, {
                    status: assistantMessage.status,
                    content: assistantMessage.content,
                    tokenCount: assistantMessage.tokenCount,
                });

                await chatService.updateLastMessageAt(chatId);
                // Close the stream
                reply.raw.end();
            } catch (error) {
                const errorMessage = 'Error occurred during chat streaming';

                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error,
                });

                assistantMessage.status = 'error';
                assistantMessage.content = errorMessage;
                assistantMessage.isDone = true;

                writeData('error', assistantMessage);

                await messageService.update(assistantMessage.id, {
                    status: assistantMessage.status,
                    content: assistantMessage.content,
                    tokenCount: 0,
                });
                reply.raw.end();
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
