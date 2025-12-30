import { Message } from '../models/Message.js';
import { MessageDetail } from '../models/MessageDetail.js';

/**
 * Extract text content from user or assistant message
 * @param {Message|MessageDetail} instance
 * @param {string|null} fallback
 * @returns {string}
 */
export function extractMessageContent(instance, fallback = '') {
    if (instance instanceof MessageDetail && instance.content.length > 0) {
        return instance.content;
    } else if (Array.isArray(instance.parts) && instance.parts.length > 0) {
        return instance.parts
            .filter((part) => part.type === 'text' && part.text)
            .map((part) => part.text)
            .join('');
    } else {
        return fallback;
    }
}
