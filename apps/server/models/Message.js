import { parseString, parseDate, parseNumber } from '../lib/common.js';

export class Message {
    id = '';
    type = '';
    role = '';
    modelId = '';
    chatId = '';
    userId = '';
    content = '';
    tokenCount = 0;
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
        message.modelId = parseString(row.model_id);
        message.chatId = parseString(row.chat_id);
        message.userId = parseString(row.user_id);
        message.content = parseString(row.content);
        message.tokenCount = parseNumber(row.token_count);
        message.createdAt = parseDate(row.created_at);
        return message;
    }
}

export class MessageDetail extends Message {
    modelKey = '';
    modelName = '';
    chatName = '';

    /**
     * Parse a database row to a message detail
     * @param {object} row
     * @returns {MessageDetail}
     */
    static parseRow(row) {
        const message = new MessageDetail();

        message.id = parseString(row.id);
        message.type = parseString(row.type);
        message.role = parseString(row.role);
        message.modelId = parseString(row.model_id);
        message.chatId = parseString(row.chat_id);
        message.userId = parseString(row.user_id);
        message.content = parseString(row.content);
        message.tokenCount = parseNumber(row.token_count);
        message.createdAt = parseDate(row.created_at);
        message.modelKey = parseString(row.model_key);
        message.modelName = parseString(row.model_name);
        message.chatName = parseString(row.chat_name);
        return message;
    }
}
