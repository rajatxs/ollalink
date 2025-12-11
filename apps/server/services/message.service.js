import pg from './pg.service.js';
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
        const sql = `SELECT * FROM ollalink_messages WHERE chat_id = $1 ORDER BY created_at DESC LIMIT $2;`;
        const { rows } = await pg.ref().query(sql, [chatId, limit]);
        return rows.map(Message.parseRow);
    },

    /**
     * Creates a new message in the database.
     * @param {Omit<Message, 'id'|'createdAt'>} data
     * @returns {Promise<Message | null>}
     */
    async create(data) {
        const sql = `
        INSERT INTO ollalink_messages 
        (type, role, status, model_id, chat_id, user_id, last_message_id, content, token_count) VALUES 
        ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *;`;

        const { rows } = await pg.ref().query(sql, [data.type, data.role, data.status, data.modelId, data.chatId, data.userId || null, data.lastMessageId || null, data.content, data.tokenCount]);
        const [first] = rows;
        return first ? Message.parseRow(first) : null;
    },
};
