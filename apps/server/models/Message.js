import { parseString, parseDate, parseNumber } from '../lib/common.js';

export class Message {
    id = '';
    type = '';
    role = '';
    status = '';
    modelId = '';
    chatId = '';
    userId = '';
    lastMessageId = '';
    content = '';
    tokenCount = 0;

    // TODO: Remove isDone class property (status field should determine completion)
    isDone = true;
    createdAt = new Date();

    /**
     * Parse a database row to a message
     * @param {object} row
     * @returns {Message}
     */
    static parseRow(row) {
        const message = new Message();

        message.id = parseString(row.id);
        message.type = parseString(row.type);
        message.role = parseString(row.role);
        message.status = parseString(row.status);
        message.modelId = parseString(row.model_id);
        message.chatId = parseString(row.chat_id);
        message.userId = parseString(row.user_id);
        message.lastMessageId = parseString(row.last_message_id);
        message.content = parseString(row.content);
        message.tokenCount = parseNumber(row.token_count);
        message.createdAt = parseDate(row.created_at);
        return message;
    }
}
