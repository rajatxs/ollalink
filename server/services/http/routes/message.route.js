import { v4 as uuid } from 'uuid';
import { streamText, convertToModelMessages, validateUIMessages } from 'ai';
import { createOllama } from 'ollama-ai-provider-v2';
import { webSearchTool } from '../../generative/tools.js';
import { fetchSearchResults } from '../../generative/utils.js';
import config from '../../../lib/config.js';
import { extractMessageContent } from '../../../lib/message.js';

import chatService from '../../chat.service.js';
import messageService from '../../message.service.js';
import memoryService from '../../memory.service.js';
import ollama from '../../../lib/ollama.js';
import prompt from '../../../lib/prompt.js';
import logger from '../../../lib/logger.js';

/**
 * Register all message related API routes
 * @version 1
 * @type {import('fastify').FastifyPluginCallback}
 * @returns {void}
 */
export default function messageApiRoutes_v1(instance, options, done) {
    instance.route({
        method: 'GET',
        url: '/',
        preHandler: instance.auth([instance['verifyAuth']]),
        schema: {
            querystring: {
                type: 'object',
                properties: {
                    limit: { type: 'number', minimum: 1, maximum: 100, default: 20 },
                },
            },
        },
        async handler(request, reply) {
            try {
                const chatId = String(request.params.chatId);
                const userId = request.requestContext.get('userId');
                const limit = request.requestContext.get('pageLimit');
                const messages = await messageService.findByChatId(userId, chatId, limit);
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
        url: '/:messageId',
        preHandler: instance.auth([instance['verifyAuth']]),
        schema: {
            params: {
                type: 'object',
                required: ['chatId', 'messageId'],
                properties: {
                    chatId: { type: 'string', format: 'uuid' },
                    messageId: { type: 'string', format: 'uuid' },
                },
            },
        },
        async handler(request, reply) {
            try {
                const chatId = String(request.params.chatId);
                const messageId = String(request.params.messageId);
                const userId = request.requestContext.get('userId');
                const message = await messageService.findById(userId, chatId, messageId);

                if (message) {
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
                                    thinking: { type: 'boolean', default: false },
                                    websearch: { type: 'boolean', default: false },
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
        preHandler: instance.auth([instance['verifyOptionalAuth']]),
        async handler(request, reply) {
            const chatId = request.params.chatId;
            const message = request.body.message;
            let userId = request.requestContext.get('userId');

            /** @type {boolean} */
            const isThinking = message.metadata.thinking;

            /** @type {boolean} */
            const useWebSearch = message.metadata.websearch;

            /** @type {import('ai').SystemModelMessage[]} */
            let systemMessages = [];

            /** @type {import('ai').UIMessage[]} */
            let messages = [];

            /** @type {Array<Object>} */
            let resultSources = [];

            /** @type {string} */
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
                // Fetch existing chat history
                const history = await messageService.findPublicByChatId(chatId);

                if (history.length > 0) {
                    messages.push(...history.reverse());
                }

                if (useWebSearch) {
                    const searchResults = await fetchSearchResults(extractMessageContent(message, ''));
                    resultSources = searchResults.sources;
                    systemMessages.push(prompt.systemWebSearchPrompt(searchResults.content));
                }

                // Add the new message
                messages.push(message);

                // Push system memory prompt if user is authenticated
                if (userId) {
                    // Load user's memory content
                    const memory = await memoryService.getCombinedRawContentByUser(userId);

                    // Push memory prompt if memory exists
                    if (memory.length > 0) {
                        systemMessages.push(prompt.systemChatMemoryPrompt(memory));
                    }
                } else {
                    systemMessages.push(prompt.systemChatPrompt());
                }

                const validatedMessages = await validateUIMessages({ messages });
                const userMessagePromise = messageService.create(message.id, {
                    modelId: selectedModelId,
                    replyOf: null,
                    chatId,
                    userId,
                    role: message.role,
                    content: extractMessageContent(message, null),
                    parts: message.parts,
                    position: 0,
                    tokenCount: message.metadata.tokenCount,
                    finishReason: null,
                    metadata: {
                        thinking: isThinking,
                    },
                });

                // Update the chat's last message timestamp
                chatService.updateLastMessageAt(chatId);

                const ollama = createOllama({
                    baseURL: config.ollamaServerUrl,
                    headers: {
                        Authorization: `Bearer ${config.ollamaServerApiKey}`,
                    },
                });

                const result = streamText({
                    model: ollama(selectedModelId),
                    system: systemMessages,
                    messages: await convertToModelMessages(validatedMessages),
                    providerOptions: {
                        ollama: {
                            think: isThinking,
                        },
                    },
                });

                // Necessary headers for the Vercel AI Client to recognize the stream
                reply.header('X-Vercel-AI-Data-Stream', 'v1');
                reply.header('Content-Type', 'text/plain; charset=utf-8');

                return reply.status(201).send(
                    result.toUIMessageStreamResponse({
                        sendReasoning: true,
                        generateMessageId() {
                            const newId = uuid();
                            return newId;
                        },
                        messageMetadata(options) {
                            if (options.part.type === 'start') {
                                return {
                                    modelId: selectedModelId,
                                    sources: resultSources,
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
                            userMessagePromise.then(function () {
                                messageService.create(responseMessage.id, {
                                    modelId: selectedModelId,
                                    replyOf: message.id,
                                    chatId,
                                    userId,
                                    role: responseMessage.role,
                                    content: extractMessageContent(responseMessage, null),
                                    parts: responseMessage.parts,
                                    position: 1,
                                    tokenCount: responseMessage.metadata.tokenCount,
                                    finishReason: finishReason || null,
                                    metadata: {
                                        thinking: isThinking,
                                    },
                                });
                            });

                            messages = [];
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
        preHandler: instance.auth([instance['verifyOptionalAuth']]),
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

    done();
}
