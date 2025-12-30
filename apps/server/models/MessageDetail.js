import { parseString, parseDate, parseNumber, parseObject, parseArray } from '../lib/common.js';

/**
 * MessageDetail model representing a full chat message
 */
export class MessageDetail {
    /**
     * UUID of the message - maps to "id" column in ollalink_messages table
     * @type {string}
     */
    id = '';

    /**
     * Model ID - maps to "model_id" column in ollalink_messages table
     * @type {string}
     */
    modelId = '';

    /**
     * Reply to message ID - maps to "reply_of" column in ollalink_messages table
     * @type {string|null}
     */
    replyOf = null;

    /**
     * Chat ID - maps to "chat_id" column in ollalink_messages table
     * @type {string}
     */
    chatId = '';

    /**
     * User ID - maps to "user_id" column in ollalink_messages table
     * @type {string|null}
     */
    userId = null;

    /**
     * Role of the message sender - maps to "role" column in ollalink_messages table
     * @type {'system'|'user'|'assistant'|'tool'|'data'}
     */
    role = 'user';

    /**
     * Message content - maps to "content" column in ollalink_messages table
     * @type {string|null}
     */
    content = null;

    /**
     * Message parts - maps to "parts" column in ollalink_messages table
     * @type {Array<Record<string, any>>}
     */
    parts = [];

    /**
     * Message position - maps to "position" column in ollalink_messages table
     * @type {number}
     */
    position = 0;

    /**
     * Token count - maps to "token_count" column in ollalink_messages table
     * @type {number}
     */
    tokenCount = 0;

    /**
     * Finish reason - maps to "finish_reason" column in ollalink_messages table
     * @type {string}
     */
    finishReason = '';

    /**
     * Metadata - maps to "metadata" column in ollalink_messages table
     * @type {Record<string, any>}
     */
    metadata = {};

    /**
     * Created at timestamp - maps to "created_at" column in ollalink_messages table
     * @type {Date}
     */
    createdAt = new Date();

    // TODO: Remove isDone class property (status field should determine completion)
    isDone = true;

    /**
     * Parse a database row to a message
     * @param {object} row
     * @returns {MessageDetail}
     */
    static parseRow(row) {
        const message = new MessageDetail();

        message.id = parseString(row.id);
        message.modelId = parseString(row.model_id);
        message.replyOf = parseString(row.reply_of, null);
        message.chatId = parseString(row.chat_id);
        message.userId = parseString(row.user_id, null);

        message.role = parseString(row.role, 'user');
        message.content = parseString(row.content, null);
        message.parts = parseArray(row.parts, []);
        message.position = parseNumber(row.position, 0);

        message.tokenCount = parseNumber(row.token_count, 0);
        message.finishReason = parseString(row.finish_reason, 'stop');
        message.metadata = parseObject(row.metadata, {});
        message.createdAt = parseDate(row.created_at);
        return message;
    }

    /**
     * Extract text content from user or assistant message
     * @param {MessageDetail} instance
     * @param {string|null} fallback
     * @returns {string}
     */
    static extractMessageContent(instance, fallback = '') {
        if (Array.isArray(instance.parts) && instance.parts.length > 0) {
            return instance.parts
                .filter((part) => part.type === 'text' && part.text)
                .map((part) => part.text)
                .join('');
        } else {
            return fallback;
        }
    }
}
