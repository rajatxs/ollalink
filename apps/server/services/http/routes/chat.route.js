import chatService from '../../chat.service.js';
import messageService from '../../message.service.js';
import memoryService from '../../memory.service.js';
import ollama from '../../../lib/ollama.js';
import prompt from '../../../lib/prompt.js';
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
                return reply.status(200).send(chats);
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
                const userId = request.requestContext.get('userId');
                const chatId = String(request.params.chatId);
                const chat = await chatService.get(chatId);

                if (chat) {
                    if (chat.userId === userId) {
                        return reply.status(200).send(chat);
                    } else {
                        return reply.status(403).send({ error: 'You do not have permission to access this chat' });
                    }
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
        url: '/public/:chatId',
        async handler(request, reply) {
            try {
                const chatId = String(request.params.chatId);
                const chat = await chatService.findPublicById(chatId);

                if (chat) {
                    // remove isPinned and isPublic from chat object
                    delete chat.isPinned;
                    delete chat.isPublic;

                    const messages = await messageService.findByChatId(chatId);
                    return reply.status(200).send(Object.assign(chat, { messages }));
                } else {
                    return reply.status(404).send({ error: 'Chat not found' });
                }
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                return reply.status(500).send({ error: 'Unable to get public chat information' });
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
                return reply.status(200).send(messages);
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
                    return reply.status(200).send(message);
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
                properties: {
                    prompt: { type: 'string', default: '' },
                },
            },
        },
        async handler(request, reply) {
            try {
                const userId = request.requestContext.get('userId');
                const name = chatService.extractTitleFromMessage(request.body.prompt);
                const chat = await chatService.create(name, userId || null);
                return reply.status(201).send(chat);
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

            /** @type {Array<{role: string, content: string}>> */
            let ollamaMessages = [prompt.systemChatPrompt()];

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

            // Initialize chat session
            try {
                // Prepare for streaming chat response
                let fullContent = '';
                let tokenCount = 0;

                // Save the user message to the database
                const _userMessage = await messageService.create({
                    type: paramMessageType,
                    role: 'user',
                    status: 'done',
                    modelId: paramModelId,
                    chatId,
                    userId: userId || null,
                    content: paramMessageContent,
                    lastMessageId: '',
                    tokenCount: 0,
                });

                userMessageId = _userMessage ? _userMessage.id : null;
                writeData('user_message', _userMessage);

                chatService.updateLastMessageAt(chatId);

                if (userId) {
                    // Load user's memory content
                    const memory = await memoryService.getCombinedRawContentByUser(userId);

                    if (memory.length > 0) {
                        ollamaMessages.push(prompt.systemChatMemoryPrompt(memory));
                    }
                }

                // Get chat context for the model
                const history = await chatService.findContext(chatId, 20);

                if (history.length > 0) {
                    ollamaMessages.push(...history);
                }

                // Request the streaming chat response
                const stream = await ollama.chat({
                    model: paramModelId,
                    messages: ollamaMessages,
                    stream: true,
                    think: false,
                });

                // Process streaming response chunks
                for await (const _chunk of stream) {
                    let token = '';

                    if (_chunk.message) {
                        token = _chunk.message.content || '';
                        fullContent += token;
                        tokenCount += 1;
                    }

                    // Send chunk to client
                    writeData('response_chunk', {
                        content: token,
                        isDone: _chunk.done,
                    });
                }

                // Save the complete message
                const _messageInfo = await messageService.create({
                    type: paramMessageType,
                    role: 'assistant',
                    status: 'done',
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
                let errorMessage = 'An error occurred during chat streaming';
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });

                const _messageInfo = await messageService.create({
                    type: paramMessageType,
                    role: 'assistant',
                    status: 'error',
                    modelId: paramModelId,
                    chatId,
                    userId: userId || null,
                    lastMessageId: userMessageId,
                    content: errorMessage,
                    tokenCount: 0,
                });
                writeData('response_error', _messageInfo);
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
                    reply.status(200).send(updatedChat);
                } else {
                    return reply.code(403).send({ error: 'You are not authorized to update this chat' });
                }
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                reply.code(500).send({ error: 'An error occurred while updating the chat name' });
            }
        },
    });

    instance.route({
        method: 'PUT',
        url: '/:chatId/scope',
        preHandler: instance.auth,
        schema: {
            body: {
                type: 'object',
                required: ['isPublic'],
                properties: {
                    isPublic: {
                        type: 'boolean',
                        default: false,
                    },
                },
            },
        },
        async handler(request, reply) {
            const chatId = String(request.params.chatId);
            const userId = String(request.requestContext.get('userId'));
            const isPublic = Boolean(request.body.isPublic);

            try {
                const isOwner = await chatService.checkOwnership(chatId, userId);

                if (isOwner) {
                    const updatedChat = await chatService.updatePublic(chatId, isPublic);
                    reply.status(200).send(updatedChat);
                } else {
                    return reply.code(403).send({ error: 'You are not authorized to update this chat' });
                }
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                reply.code(500).send({ error: 'An error occurred while updating the chat scope' });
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
