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
