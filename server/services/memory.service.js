import pg from './pg.service.js';
import { Memory } from '../models/Memory.js';

export default {
    /**
     * Retrieves memories for a user
     * @param {string} userId
     * @returns {Promise<Memory[]>}
     */
    async getByUser(userId) {
        const sql = `SELECT * FROM ollalink_memories WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20;`;
        const { rows } = await pg.ref().query(sql, [userId]);
        return rows.map(Memory.parseRow);
    },

    /**
     * Gets content strings from all memories for a user
     * @param {string} userId
     * @returns {Promise<string[]>}
     */
    async getContentsByUser(userId) {
        const sql = `SELECT content FROM ollalink_memories WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20;`;
        const { rows } = await pg.ref().query(sql, [userId]);

        if (Array.isArray(rows) && rows.length > 0) {
            return rows.map(function (row) {
                return row.content;
            });
        } else {
            return [];
        }
    },

    /**
     * Gets combined raw content from all memories for a user, numbered sequentially
     * @param {string} userId
     * @returns {Promise<string>}
     */
    async getCombinedRawContentByUser(userId) {
        const contents = await this.getContentsByUser(userId);
        /** @type {string} */
        let raw;

        if (contents.length === 0) {
            // No memories found
            raw = '';
        } else if (contents.length === 1) {
            // Single memory
            [raw] = contents;
        } else {
            // Multiple memories - combine with numbering
            raw = contents
                .map(function (item, index) {
                    return `${index + 1}. ${item.trim()}`;
                })
                .join('\n');
        }

        return raw;
    },

    /**
     * Creates a new memory
     * @param {string} userId
     * @param {string} role
     * @param {string} content
     * @returns {Promise<Memory|null>}
     */
    async create(userId, role, content) {
        const sql = `INSERT INTO ollalink_memories (user_id, role, content) VALUES ($1, $2, $3) RETURNING *;`;
        const { rows } = await pg.ref().query(sql, [userId, role, content]);
        const [first] = rows;
        return first ? Memory.parseRow(first) : null;
    },

    /**
     * Deletes a memory by ID
     * @param {string} id
     * @param {string} userId
     * @returns {Promise<boolean>}
     */
    async delete(id, userId) {
        const sql = `DELETE FROM ollalink_memories WHERE id = $1 AND user_id = $2 RETURNING id;`;
        const { rows } = await pg.ref().query(sql, [id, userId]);
        const [first] = rows;
        return Boolean(first);
    },
};
