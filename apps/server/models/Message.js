import { parseString, parseDate, parseNumber, parseObject, parseArray } from '../lib/common.js';

/**
 * @typedef MessageMetadata
 * @property {string} modelId - ID of the model used for this message
 * @property {number} tokenCount - Number of tokens in this message
 * @property {Date} createdAt - When this message was created
 */

export class Message {
    /**
     * UUID of the message - maps to "id" column in ollalink_messages table
     * @type {string}
     */
    id = '';

    /**
     * Role of the message sender - maps to "role" column in ollalink_messages table
     * @type {'system'|'user'|'assistant'|'tool'|'data'}
     */
    role = 'user';

    /**
     * Metadata for the message
     * @type {MessageMetadata}
     */
    metadata = {
        // Model ID - maps to "model_id" column in ollalink_messages table
        modelId: '',

        // Token count - maps to "token_count" column in ollalink_messages table
        tokenCount: 0,

        // Created at - maps to "created_at" column in ollalink_messages table
        createdAt: new Date(),
    };

    /**
     * Message parts - maps to "parts" column in ollalink_messages table
     * @type {Array<Record<string, any>>}
     */
    parts = [];

    /**
     * Parse a database row into a Message object
     * @param {Object} row - Database row object
     * @returns {Message} Parsed message object
     */
    static parseRow(row) {
        const message = new Message();

        message.id = parseString(row.id);
        message.role = parseString(row.role, 'user');
        message.metadata.modelId = parseString(row.model_id, '');
        message.metadata.tokenCount = parseNumber(row.token_count, 0);
        message.metadata.createdAt = parseDate(row.created_at, new Date());
        message.parts = parseArray(row.parts, []);
        return message;
    }

    /**
     * Parse a UI message object into a Message object
     * @param {Object} data - UI message object
     * @returns {Message} Parsed message object
     */
    static parseUIMessage(data) {
        const message = new Message();
        message.id = parseString(data.id);
        message.role = parseString(data.role, 'user');

        if (data.metadata) {
            message.metadata.modelId = parseString(data.metadata.modelId, '');
            message.metadata.tokenCount = parseNumber(data.metadata.tokenCount, 0);
            message.metadata.createdAt = parseDate(data.metadata.createdAt, new Date());
        }
        message.parts = parseArray(data.parts, []);
        return message;
    }

    /**
     * Convert the message to a plain object
     * @returns {Object} Plain object representation
     */
    toObject() {
        return {
            id: this.id,
            role: this.role,
            metadata: this.metadata,
            parts: this.parts,
        };
    }

    /**
     * Convert the message to JSON
     * @returns {Object} JSON representation
     */
    toJSON() {
        return this.toObject();
    }
}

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
