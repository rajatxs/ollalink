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
     * @returns {Promise<Chat[]>}
     */
    async findByUserId(userId, limit = 20, offset = 0) {
        const sql = `SELECT * FROM ollalink_chats WHERE user_id = $1 ORDER BY last_message_at DESC LIMIT $2 OFFSET $3;`;
        const { rows } = await pg.ref().query(sql, [userId, limit, offset]);
        return rows.map(Chat.parseRow);
    },

    /**
     * Retrieves chat context (recent messages) for a chat from the database.
     * @param {string} chatId
     * @param {number} limit - Number of messages to retrieve (default: 20)
     * @returns {Promise<Array<{role: string, content: string}>}
     */
    async findContext(chatId, limit = 20) {
        const sql = `SELECT role, content FROM ollalink_messages WHERE chat_id = $1 ORDER BY created_at DESC LIMIT $2;`;
        const { rows } = await pg.ref().query(sql, [chatId, limit]);

        return rows.reverse().map(function (row) {
            return { role: row.role, content: row.content };
        });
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
        const { rows } = await pg.ref().query(sql, [id, name, userId]);
        const [first] = rows;
        return first ? Chat.parseRow(first) : null;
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
};
