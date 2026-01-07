import pg from './pg.service.js';
import { User } from '../models/User.js';

export default {
    /**
     * Retrieves a user by their ID from the database.
     * @param {string} id
     * @returns {Promise<User | null>}
     */
    async get(id) {
        const sql = `SELECT * FROM ollalink_users WHERE id = $1;`;
        const { rows } = await pg.ref().query(sql, [id]);
        const [first] = rows;
        return first ? User.parseRow(first) : null;
    },

    /**
     * Checks if a user exists in the database.
     * @param {string} id
     * @returns {Promise<boolean>}
     */
    async exists(id) {
        const { rows } = await pg.ref().query('SELECT COUNT(id) AS count FROM ollalink_users WHERE id = $1;', [id]);
        const [first] = rows;
        return first ? first.count > 0 : false;
    },

    /**
     * Creates a new user in the database.
     * @param {Omit<User, 'createdAt' | 'updatedAt'>} user
     * @returns {Promise<User | null>}
     */
    async create(user) {
        const sql = `INSERT INTO ollalink_users (id, first_name, last_name, image_url, email) VALUES ($1, $2, $3, $4, $5) RETURNING *;`;
        const { rows } = await pg.ref().query(sql, [user.id, user.firstName, user.lastName, user.imageUrl, user.email]);
        const [first] = rows;
        return first ? User.parseRow(first) : null;
    },

    /**
     * Updates an existing user in the database.
     * @param { Omit<User, 'createdAt' | 'updatedAt'>} user
     * @returns {Promise<User | null>}
     */
    async update(user) {
        const sql = `UPDATE ollalink_users SET first_name = $2, last_name = $3, image_url = $4, email = $5, updated_at = NOW() WHERE id = $1 RETURNING *;`;
        const { rows } = await pg.ref().query(sql, [user.id, user.firstName, user.lastName, user.imageUrl, user.email]);
        const [first] = rows;
        return first ? User.parseRow(first) : null;
    },
};
