import { parseString, parseBoolean, parseDate } from '../lib/common.js';

export class User {
    id = '';
    isEnabled = true;
    firstName = '';
    lastName = '';
    imageUrl = '';
    email = '';
    createdAt = new Date();
    updatedAt = new Date();

    /**
     * Parse a database row to a user
     * @param {object} row
     * @returns {User}
     */
    static parseRow(row) {
        const user = new User();

        user.id = parseString(row.id);
        user.isEnabled = parseBoolean(row.is_enabled);
        user.firstName = parseString(row.first_name);
        user.lastName = parseString(row.last_name);
        user.imageUrl = parseString(row.image_url);
        user.email = parseString(row.email);
        user.createdAt = parseDate(row.created_at);
        user.updatedAt = parseDate(row.updated_at);
        return user;
    }
}
