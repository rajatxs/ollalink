import chatService from '../../chat.service.js';
import messageService from '../../message.service.js';
import logger from '../../../lib/logger.js';
import messageRoutes from './message.route.js';

/**
 * Register all chat related API routes
 * @version 1
 * @type {import('fastify').FastifyPluginCallback}
 * @returns {void}
 */
export default function chatApiRoutes_v1(instance, options, done) {
    instance.register(messageRoutes, { prefix: '/:chatId/messages' });

    /** Get all chats for a user */
    instance.route({
        method: 'GET',
        url: '/',
        preHandler: instance.auth([instance['verifyAuth']]),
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

    /** Get chat information */
    instance.route({
        method: 'GET',
        url: '/:chatId',
        preHandler: instance.auth([instance['verifyAuth']]),
        schema: {
            params: {
                type: 'object',
                required: ['chatId'],
                properties: {
                    chatId: { type: 'string', format: 'uuid' },
                },
            },
        },
        async handler(request, reply) {
            try {
                const userId = request.requestContext.get('userId');
                const chatId = String(request.params.chatId);
                const chat = await chatService.findById(userId, chatId);

                if (chat) {
                    return reply.status(200).send(chat);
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

    /** Get public chat information */
    instance.route({
        method: 'GET',
        url: '/public/:chatId',
        schema: {
            params: {
                type: 'object',
                required: ['chatId'],
                properties: {
                    chatId: { type: 'string', format: 'uuid' },
                },
            },
        },
        async handler(request, reply) {
            try {
                const chatId = String(request.params.chatId);
                const chat = await chatService.findPublicById(chatId);

                if (chat) {
                    // remove isPinned and isPublic from chat object
                    delete chat.isPinned;
                    delete chat.isPublic;

                    const messages = await messageService.findPublicByChatId(chatId);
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

    /** Create new chat */
    instance.route({
        method: 'POST',
        url: '/',
        preHandler: instance.auth([instance['verifyOptionalAuth']]),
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

    /** Update chat name */
    instance.route({
        method: 'PUT',
        url: '/:chatId',
        preHandler: instance.auth([instance['verifyAuth']]),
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

    /** Update pinned status of a chat */
    instance.route({
        method: 'PUT',
        url: '/:chatId/pin',
        preHandler: instance.auth([instance['verifyAuth']]),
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
                required: ['isPinned'],
                properties: {
                    isPinned: {
                        type: 'boolean',
                        default: false,
                    },
                },
            },
        },
        async handler(request, reply) {
            const chatId = String(request.params.chatId);
            const userId = String(request.requestContext.get('userId'));
            const isPinned = Boolean(request.body.isPinned);

            try {
                const isOwner = await chatService.checkOwnership(chatId, userId);

                if (isOwner) {
                    const updatedChat = await chatService.updatePinned(chatId, isPinned);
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
                reply.code(500).send({ error: 'An error occurred while updating the chat pin status' });
            }
        },
    });

    /** Update scope of a chat */
    instance.route({
        method: 'PUT',
        url: '/:chatId/scope',
        preHandler: instance.auth([instance['verifyAuth']]),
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

    /** Delete a chat */
    instance.route({
        method: 'DELETE',
        url: '/:chatId',
        preHandler: instance.auth([instance['verifyAuth']]),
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
