import pg from './pg.service.js';
import { Chat } from '../models/Chat.js';

export default {
    /**
     * Retrieves a chat by its ID from the database.
     * @param {string} id
     * @returns {Promise<Chat | null>}
     */
    async get(id) {
        const sql = `SELECT * FROM ollalink_chats WHERE id = $1;`;
        const { rows } = await pg.ref().query(sql, [id]);
        const [first] = rows;
        return first ? Chat.parseRow(first) : null;
    },

    /**
     * Retrieves a public chat by its ID from the database.
     * @param {string} id
     * @returns {Promise<Chat | null>}
     */
    async findPublicById(id) {
        const sql = 'SELECT * FROM ollalink_chats WHERE id = $1 and is_public = TRUE;';
        const { rows } = await pg.ref().query(sql, [id]);
        const [first] = rows;
        return first ? Chat.parseRow(first) : null;
    },

    /**
     * Checks if a chat belongs to a user.
     * @param {string} id
     * @param {string} userId
     * @returns {Promise<boolean>}
     */
    async checkOwnership(id, userId) {
        const sql = `SELECT COUNT(id) AS count FROM ollalink_chats WHERE id = $1 AND user_id = $2;`;
        const { rows } = await pg.ref().query(sql, [id, userId]);
        const [first] = rows;
        return first ? first.count > 0 : false;
    },

    /**
     * Checks if a chat exists in the database.
     * @param {string} id
     * @returns {Promise<boolean>}
     */
    async exists(id) {
        const { rows } = await pg.ref().query('SELECT COUNT(id) AS count FROM ollalink_chats WHERE id = $1;', [id]);
        const [first] = rows;
        return first ? first.count > 0 : false;
    },

    /**
     * Retrieves all chats for a user from the database.
     * @param {string} userId
     * @param {Object} options
     * @param {number} options.limit - Number of chats to retrieve (default: 20)
     * @param {number} options.offset - Number of chats to skip (default: 0)
     * @param {string} options.search - Search query (default: '')
     * @returns {Promise<Chat[]>}
     */
    async findByUserId(userId, options = {}) {
        const { limit = 20, offset = 0, search = '' } = options;
        let sql,
            params = [];

        if (search.length > 0) {
            sql = `SELECT * FROM ollalink_chats WHERE user_id = $1 AND name ILIKE $2 ORDER BY last_message_at DESC LIMIT $3 OFFSET $4;`;
            params = [userId, `%${search}%`, limit, offset];
        } else {
            sql = `SELECT * FROM ollalink_chats WHERE user_id = $1 ORDER BY last_message_at DESC LIMIT $2 OFFSET $3;`;
            params = [userId, limit, offset];
        }
        const { rows } = await pg.ref().query(sql, params);
        return rows.map(Chat.parseRow);
    },

    /**
     * Retrieves chat context (recent messages) for a chat from the database.
     * @param {string} chatId
     * @param {number} limit - Number of messages to retrieve (default: 20)
     * @returns {Promise<Array<{role: string, content: string}>}
     */
    async findContext(chatId, limit = 20) {
        const sql = `SELECT role, content FROM ollalink_messages WHERE chat_id = $1 ORDER BY created_at DESC, position DESC LIMIT $2;`;
        const { rows } = await pg.ref().query(sql, [chatId, limit]);

        return rows.reverse().map(function (row) {
            return { role: row.role, content: row.content };
        });
    },

    /**
     * Extracts a title from the first message of a chat.
     * @param {string} [message]
     * @returns {string} Extracted title
     */
    extractTitleFromMessage(message = 'New chat') {
        const cleaned = message.trim().replace(/\s+/g, ' ');

        if (cleaned) {
            // take first sentence
            let sentence = cleaned.split(/[.!?]/)[0];

            // limit to first 8 words
            const words = sentence.split(' ');

            if (words.length > 8) {
                sentence = words.slice(0, 8).join(' ');
            }

            return sentence.charAt(0).toUpperCase() + sentence.slice(1);
        } else {
            return 'New Chat';
        }
    },

    /**
     * Creates a new chat in the database.
     * @param {string} name
     * @param {string | null} userId
     * @returns {Promise<Chat | null>}
     */
    async create(name = 'New chat', userId = null) {
        const sql = `INSERT INTO ollalink_chats (name, user_id) VALUES ($1, $2) RETURNING *;`;
        const { rows } = await pg.ref().query(sql, [name, userId]);
        const [first] = rows;
        return first ? Chat.parseRow(first) : null;
    },

    /**
     * Creates a new chat in the database with a specific ID.
     * @param {string} id
     * @param {string} name
     * @param {string | null} userId
     * @returns {Promise<Chat | null>}
     */
    async createWithId(id, name = 'New chat', userId = null) {
        const sql = `INSERT INTO ollalink_chats (id, name, user_id) VALUES ($1, $2, $3) RETURNING *;`;
        const { rows } = await pg.ref().query(sql, [id, name, userId || null]);
        const [first] = rows;
        return first ? Chat.parseRow(first) : null;
    },

    /**
     * Synchronizes a chat by either updating the last message timestamp if it exists, or creating a new chat.
     * @param {string} id
     * @param {string} name
     * @param {string|null} userId
     * @returns {Promise<Chat | null>}
     */
    async syncWithId(id, name = 'New chat', userId = null) {
        const exists = await this.exists(id);

        if (exists) {
            // Update last message timestamp
            return await this.updateLastMessageAt(id);
        } else {
            // Create new chat
            return await this.createWithId(id, name, userId);
        }
    },

    /**
     * Updates the last message at timestamp of a chat in the database.
     * @param {string} id
     * @returns {Promise<Chat | null>}
     */
    async updateLastMessageAt(id) {
        const sql = `UPDATE ollalink_chats SET last_message_at = NOW() WHERE id = $1 RETURNING *;`;
        const { rows } = await pg.ref().query(sql, [id]);
        const [first] = rows;
        return first ? Chat.parseRow(first) : null;
    },

    /**
     * Updates the pinned status of a chat in the database.
     * @param {string} id
     * @param {boolean} isPinned
     * @returns {Promise<Chat | null>}
     */
    async updatePinned(id, isPinned) {
        const sql = `UPDATE ollalink_chats SET is_pinned = $2 WHERE id = $1 RETURNING *;`;
        const { rows } = await pg.ref().query(sql, [id, isPinned]);
        const [first] = rows;
        return first ? Chat.parseRow(first) : null;
    },

    /**
     * Updates the public status of a chat in the database.
     * @param {string} id
     * @param {boolean} isPublic
     * @returns {Promise<Chat | null>}
     */
    async updatePublic(id, isPublic) {
        const sql = `UPDATE ollalink_chats SET is_public = $2 WHERE id = $1 RETURNING *;`;
        const { rows } = await pg.ref().query(sql, [id, isPublic]);
        const [first] = rows;
        return first ? Chat.parseRow(first) : null;
    },

    /**
     * Updates the name of a chat in the database.
     * @param {string} id
     * @param {string} name
     * @returns {Promise<Chat | null>}
     */
    async updateName(id, name) {
        const sql = `UPDATE ollalink_chats SET name = $2 WHERE id = $1 RETURNING *;`;
        const { rows } = await pg.ref().query(sql, [id, name]);
        const [first] = rows;
        return first ? Chat.parseRow(first) : null;
    },

    /**
     * Deletes a chat from the database.
     * @param {string} id
     * @returns {Promise<boolean>}
     */
    async delete(id) {
        const sql = `DELETE FROM ollalink_chats WHERE id = $1;`;
        const { rows } = await pg.ref().query(sql, [id]);
        return rows.length > 0;
    },
};
