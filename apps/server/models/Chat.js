import { parseString, parseBoolean, parseDate } from '../lib/common.js';

export class Chat {
    id = '';
    name = '';
    isPinned = false;
    isPublic = false;
    userId = '';
    createdAt = new Date();
    lastMessageAt = new Date();

    /**
     * Parse a database row to a chat
     * @param {object} row
     * @returns {Chat}
     */
    static parseRow(row) {
        const chat = new Chat();

        chat.id = parseString(row.id);
        chat.name = parseString(row.name);
        chat.isPinned = parseBoolean(row.is_pinned);
        chat.isPublic = parseBoolean(row.is_public);
        chat.userId = parseString(row.user_id);
        chat.createdAt = parseDate(row.created_at);
        chat.lastMessageAt = parseDate(row.last_message_at);
        return chat;
    }
}
