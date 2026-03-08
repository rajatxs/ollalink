import chatService from '../../chat.service.js';
import logger from '../../../lib/logger.js';

export default {
    /**
     * Checks if the authenticated user is the owner of the chat
     * Chat ID is taken from request parameters
     * User ID is taken from request context
     * @param {import('fastify').FastifyRequest} request
     * @param {import('fastify').FastifyReply} reply
     * @param {import('fastify').FastifyDoneFunction} done
     */
    async verifyChatOwner(request, reply, done) {
        const chatId = String(request.params.chatId);
        const userId = String(request.requestContext.get('userId'));

        try {
            // Check if the authenticated user is the owner of the chat
            const isOwner = await chatService.checkOwnership(chatId, userId);

            if (isOwner) {
                done();
            } else {
                // Return 404 instead of 403 to prevent user enumeration
                reply.code(404).send({ error: 'Chat not found' });
            }
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'chat:route',
                message: error.message,
            });
            reply.code(404).send({ error: 'Chat not found' });
        }
    },
};
