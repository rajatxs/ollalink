import { clerkClient } from '@clerk/fastify';
import userService from '../../user.service.js';
import logger from '../../../lib/logger.js';

/**
 * Register all users related API routes
 * @version 1
 * @type {import('fastify').FastifyPluginCallback}
 * @returns {void}
 */
export default function userApiRoutes_v1(instance, options, done) {
    instance.route({
        method: 'GET',
        url: '/:id',
        preHandler: instance.auth([instance['verifyAuth']]),
        async handler(req, reply) {
            const userId = req.params.id;

            try {
                const user = await userService.get(userId);

                if (user) {
                    return reply.status(200).send(user);
                } else {
                    return reply.status(404).send({
                        message: 'User not found',
                    });
                }
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'user:route',
                    message: error.message,
                });
                return reply.status(500).send({
                    message: 'Unable to get user information',
                });
            }
        },
    });

    instance.route({
        method: 'POST',
        url: '/sync',
        preHandler: instance.auth([instance['verifyAuth']]),
        async handler(req, reply) {
            const userId = req.requestContext.get('userId');

            try {
                const userInfo = await clerkClient.users.getUser(userId);

                if (userInfo) {
                    // Check if user exists
                    const userExists = await userService.exists(userId);
                    const { firstName, lastName, imageUrl, primaryEmailAddress } = userInfo;
                    const email = primaryEmailAddress ? primaryEmailAddress.emailAddress : '';

                    const payload = {
                        id: userId,
                        firstName: firstName || '',
                        lastName: lastName || '',
                        imageUrl: imageUrl || '',
                        email,
                    };

                    if (userExists) {
                        // Update user if exists
                        const updated = await userService.update(payload);
                        return reply.status(200).send(updated);
                    } else {
                        // Create user if not exists
                        const created = await userService.create(payload);
                        return reply.status(201).send(created);
                    }
                } else {
                    return reply.status(404).send({
                        message: 'User not found',
                    });
                }
            } catch (error) {
                logger.log({
                    level: 'error',
                    label: 'user:route',
                    message: error.message,
                });
                return reply.status(500).send({
                    message: 'Unable to update account information',
                });
            }
        },
    });
    done();
}
