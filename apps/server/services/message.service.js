import pg from './pg.service.js';
import { v4 as uuid } from 'uuid';
import { Message } from '../models/Message.js';

export default {
    /**
     * Retrieves a message by its ID from the database.
     * @param {string} id
     * @returns {Promise<Message | null>}
     */
    async get(id) {
        const sql = `SELECT * FROM ollalink_messages WHERE id = $1;`;
        const { rows } = await pg.ref().query(sql, [id]);
        const [first] = rows;
        return first ? Message.parseRow(first) : null;
    },

    /**
     * Retrieves all messages for a chat from the database.
     * @param {string} chatId
     * @param {number} limit - Number of messages to retrieve (default: 20)
     * @returns {Promise<Message[]>}
     */
    async findByChatId(chatId, limit = 20) {
        const sql = `SELECT * FROM ollalink_messages WHERE chat_id = $1 ORDER BY created_at DESC, position DESC LIMIT $2;`;
        const { rows } = await pg.ref().query(sql, [chatId, limit]);
        return rows.map(Message.parseRow);
    },

    /**
     * Retrieves message context (recent messages) for a chat from the database.
     * @param {string} chatId
     * @param {number} limit - Number of messages to retrieve (default: 20)
     * @returns {Promise<Array<{role: string, content: string}>}
     */
    async findContextByChatId(userId, chatId, limit = 20) {
        const sql = `SELECT role, content FROM ollalink_messages WHERE user_id IS NOT DISTINCT FROM $1 AND chat_id = $2 ORDER BY created_at DESC, position DESC LIMIT $3;`;
        const { rows } = await pg.ref().query(sql, [userId, chatId, limit]);
        return rows.reverse().map(function (row) {
            return { role: row.role, content: row.content };
        });
    },

    /**
     * Inserts a new message into the database.
     * @param {Omit<Message, 'id'|'createdAt'>} data
     * @returns {Promise<Message | null>}
     */
    async create(data) {
        const sql = `
        INSERT INTO ollalink_messages 
        (type, role, status, model_id, chat_id, user_id, reply_of, content, token_count) VALUES 
        ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *;`;

        const { rows } = await pg
            .ref()
            .query(sql, [data.type, data.role, data.status, data.modelId, data.chatId, data.userId || null, data.replyOf || null, data.content, data.tokenCount]);
        const [first] = rows;
        return first ? Message.parseRow(first) : null;
    },

    /**
     * Inserts a pair of messages (user and assistant) into the database.
     * @param {string|null} userId
     * @param {string} chatId
     * @param {Pick<Message, 'type'|'modelId'|'content'>} data
     * @returns {Promise<Message[]>}
     */
    async createPair(userId, chatId, data) {
        const userMessageId = uuid();
        const sql = `
        INSERT INTO ollalink_messages 
        (id, type, role, status, model_id, chat_id, user_id, reply_of, content, position) VALUES 
        ($1, $2, 'user', 'done', $3, $4, $5, $6, $7, 0),
        (uuid_generate_v4(), $2, 'assistant', 'processing', $3, $4, $5, $1, '', 1) RETURNING *;`;
        const { rows } = await pg.ref().query(sql, [userMessageId, data.type, data.modelId, chatId, userId, data.replyOf, data.content]);
        return Array.isArray(rows) ? rows.map(Message.parseRow) : [];
    },

    /**
     * Updates a message in the database.
     * @param {string|null} userId
     * @param {string} messageId
     * @param {Pick<Message, 'status'|'content'|'tokenCount'>} data
     * @returns {Promise<Message|null>}
     */
    async update(userId, messageId, data) {
        const sql = `
        UPDATE ollalink_messages 
        SET status = $1, content = $2, token_count = $3 
        WHERE user_id IS NOT DISTINCT FROM $4 AND id = $5 RETURNING *;`;
        const { rows } = await pg.ref().query(sql, [data.status, data.content, data.tokenCount, userId, messageId]);
        const [first] = rows;
        return first ? Message.parseRow(first) : null;
    },
};
