import pg from './pg.service.js';
import { UserReport } from '../models/UserReport.js';

export default {
    /**
     * Creates a new user report
     * @param {string} userId - The ID of the user making the report
     * @param {Pick<UserReport, 'section' | 'reason' | 'notes' | 'refId'>} data - The user report data
     * @returns {Promise<UserReport | null>}
     */
    async create(userId, data) {
        const sql = 'INSERT INTO ollalink_user_reports (section, reason, notes, ref_id, user_id) VALUES ($1, $2, $3, $4, $5) RETURNING *;';
        const { rows } = await pg.ref().query(sql, [data.section, data.reason, data.notes, data.refId, userId]);
        const [first] = rows;
        return first ? UserReport.parseRow(first) : null;
    },
};
