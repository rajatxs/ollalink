import { parseString, parseDate } from '../lib/common.js';

export class User {
    id = '';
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
        user.firstName = parseString(row.first_name);
        user.lastName = parseString(row.last_name);
        user.imageUrl = parseString(row.image_url);
        user.email = parseString(row.email);
        user.createdAt = parseDate(row.created_at);
        user.updatedAt = parseDate(row.updated_at);
        return user;
    }

    /**
     * Parse a API response to a user
     * @param {object} response
     * @returns {User}
     */
    static parseResponse(response) {
        const user = new User();

        user.id = parseString(response.id);
        user.firstName = parseString(response.firstName);
        user.lastName = parseString(response.lastName);
        user.imageUrl = parseString(response.imageUrl);
        user.email = parseString(response.email);
        user.createdAt = parseDate(response.createdAt);
        user.updatedAt = parseDate(response.updatedAt);
        return user;
    }
}