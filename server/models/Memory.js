import { parseString, parseDate } from '../lib/common.js';

export class Memory {
    id = '';
    role = '';
    content = '';
    userId = '';
    createdAt = new Date();

    /**
     * Parse a database row to a memory
     * @param {object} row
     * @returns {Memory}
     */
    static parseRow(row) {
        const memory = new Memory();

        memory.id = parseString(row.id);
        memory.role = parseString(row.role);
        memory.content = parseString(row.content);
        memory.userId = parseString(row.user_id);
        memory.createdAt = parseDate(row.created_at);
        return memory;
    }
}
