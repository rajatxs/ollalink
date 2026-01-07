import pg from './pg.service.js';
import { Model } from '../models/Model.js';

export default {
    /**
     * Returns all enabled models
     * @returns {Promise<Model[]>}
     */
    async getEnabled() {
        const { rows } = await pg.ref().query('SELECT * FROM ollalink_models WHERE is_enabled = TRUE ORDER BY size;');
        return rows.map(Model.parseRow);
    },

    /**
     * Returns a model by id
     * @param {string} id
     * @returns {Promise<Model>}
     */
    async getById(id) {
        const { rows } = await pg.ref().query('SELECT * FROM ollalink_models WHERE id = $1;', [id]);

        if (Array.isArray(rows) && rows.length > 0) {
            const [first] = rows;
            return Model.parseRow(first);
        } else {
            return null;
        }
    },
};
