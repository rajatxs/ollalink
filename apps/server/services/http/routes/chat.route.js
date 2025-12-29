import { v4 as uuid } from 'uuid';
import { streamText, convertToModelMessages, validateUIMessages } from 'ai';
import { createOllama } from 'ai-sdk-ollama';
import config from '../../../lib/config.js';
import { Message } from '../../../models/Message.js';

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
        schema: {
            params: {
                type: 'object',
                required: ['chatId'],
                properties: {
                    chatId: { type: 'string', format: 'uuid' },
                },
            },
            body: {
                type: 'object',
                required: ['message'],
                properties: {
                    message: {
                        type: 'object',
                        required: ['id', 'parts'],
                        properties: {
                            id: { type: 'string', format: 'uuid' },
                            role: { type: 'string', enum: ['user', 'system'], default: 'user' },
                            parts: { type: 'array', minItems: 1, items: { type: 'object' } },
                            metadata: {
                                type: 'object',
                                required: ['modelId'],
                                properties: {
                                    modelId: { type: 'string', minLength: 2, maxLength: 100 },
                                    tokenCount: { type: 'number', default: 0 },
                                    createdAt: { type: 'string', default: '' },
                                },
                            },
                        },
                    },
                },
            },
        },
        preHandler: instance.authOptional,
        async handler(request, reply) {
            const chatId = request.params.chatId;
            const message = request.body.message;
            let userId = request.requestContext.get('userId');
            let selectedModelId;

            if (userId.length === 0) {
                userId = null;
            }

            if (message && message.metadata) {
                selectedModelId = message.metadata.modelId;
            } else {
                selectedModelId = 'gemma3:270m';
            }

            try {
                const messages = [message];
                const validatedMessages = await validateUIMessages({ messages });

                messageService.create(message.id, {
                    modelId: selectedModelId,
                    replyOf: null,
                    chatId,
                    userId,
                    role: message.role,
                    content: Message.extractMessageContent(message, null),
                    parts: message.parts,
                    position: 0,
                    tokenCount: message.metadata.tokenCount,
                    finishReason: null,
                    metadata: {},
                });

                const ollama = createOllama({
                    baseURL: config.ollamaServerUrl,
                });

                const result = streamText({
                    model: ollama(selectedModelId),
                    messages: await convertToModelMessages(validatedMessages),
                });

                // Necessary headers for the Vercel AI Client to recognize the stream
                reply.header('X-Vercel-AI-Data-Stream', 'v1');
                reply.header('Content-Type', 'text/plain; charset=utf-8');

                return reply.status(200).send(
                    result.toUIMessageStreamResponse({
                        generateMessageId() {
                            const newId = uuid();
                            return newId;
                        },
                        messageMetadata(options) {
                            if (options.part.type === 'start') {
                                return {
                                    modelId: selectedModelId,
                                    createdAt: new Date(),
                                };
                            } else if (options.part.type === 'finish') {
                                return {
                                    tokenCount: options.part.totalUsage.totalTokens,
                                };
                            }
                        },
                        originalMessages: messages,
                        onFinish({ responseMessage, finishReason }) {
                            messageService.create(responseMessage.id, {
                                modelId: selectedModelId,
                                replyOf: message.id,
                                chatId,
                                userId,
                                role: responseMessage.role,
                                content: Message.extractMessageContent(responseMessage, null),
                                parts: responseMessage.parts,
                                position: 1,
                                tokenCount: responseMessage.metadata.tokenCount,
                                finishReason: finishReason || null,
                                metadata: {},
                            });
                        },
                    }),
                );
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'chat:route',
                    message: error.message,
                });
                reply.code(500).send({ error: 'An error occurred while chat streaming' });
            }
        },
    });

    instance.route({
        method: 'POST',
        url: '/_/:chatId/messages',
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

            /** @type {string || null} */
            let userId = request.requestContext.get('userId');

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
            let assistantMessageId;

            /** @type {Array<{role: string, content: string}>> */
            let ollamaMessages = [prompt.systemChatPrompt()];

            // Set user ID to null if it is empty
            userId = userId && userId.length > 0 ? userId : null;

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

                // Get chat context for the model
                const history = await messageService.findContextByChatId(userId, chatId, 20);

                // Save the message to the database
                const [_userMessage, _assistantMessage] = await messageService.createPair(userId, chatId, {
                    type: paramMessageType,
                    modelId: paramModelId,
                    content: paramMessageContent,
                });

                assistantMessageId = _assistantMessage ? _assistantMessage.id : null;
                writeData('messages', [_userMessage, _assistantMessage]);

                // Update the chat's last message timestamp
                chatService.updateLastMessageAt(chatId);

                // 1. Push system memory prompt if user is authenticated
                if (userId) {
                    // Load user's memory content
                    const memory = await memoryService.getCombinedRawContentByUser(userId);

                    // Push memory prompt if memory exists
                    if (memory.length > 0) {
                        ollamaMessages.push(prompt.systemChatMemoryPrompt(memory));
                    }
                }

                // 2. Push chat history
                if (history.length > 0) {
                    ollamaMessages.push(...history);
                }

                // 3. Push user message
                ollamaMessages.push({ role: 'user', content: paramMessageContent });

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
                    writeData('chunk', {
                        content: token,
                        isDone: _chunk.done,
                        messageId: assistantMessageId,
                    });
                }

                // Save complete message
                const _messageInfo = await messageService.update(userId, assistantMessageId, {
                    status: 'done',
                    content: fullContent,
                    tokenCount,
                });

                if (_messageInfo) {
                    writeData('complete', _messageInfo);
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

                const _messageInfo = await messageService.update(userId, assistantMessageId, {
                    status: 'error',
                    content: errorMessage,
                    tokenCount: 0,
                });
                writeData('error', _messageInfo);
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
