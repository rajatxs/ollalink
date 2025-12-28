import { createHash } from 'crypto';

/**
 * Generate a SHA-256 hash of a value
 * @param {string} value
 * @returns {string}
 */
export function generateSha256Hash(value) {
    return createHash('sha256').update(value).digest('hex');
}

/**
 * Generate a username from a first name
 * @param {string} firstName
 * @returns {string}
 */
export function generateUsername(firstName) {
    const random = Math.floor(Math.random() * 10e4);
    return `${firstName.trim().toLowerCase().replace(/\s+/g, '')}${random}`;
}

/**
 * Parse a value to a string
 * @param {any} val
 * @param {string|null} fallback
 * @returns {string|null}
 */
export function parseString(val, fallback = '') {
    if (typeof val === 'string') {
        return val;
    } else if (typeof val === 'number') {
        return val.toString();
    } else if (typeof val === 'boolean') {
        return val ? 'Yes' : 'No';
    } else {
        return fallback;
    }
}

/**
 * Parse a value to a number
 * @param {any} val
 * @param {number|null} fallback
 * @returns {number|null}
 */
export function parseNumber(val, fallback = 0) {
    if (typeof val === 'number') {
        return val;
    } else if (typeof val === 'string') {
        return Number(val);
    } else if (typeof val === 'boolean') {
        return val ? 1 : 0;
    } else {
        return fallback;
    }
}

/**
 * Parse a value to a boolean
 * @param {any} val
 * @param {boolean} fallback
 * @returns {boolean}
 */
export function parseBoolean(val, fallback = false) {
    if (typeof val === 'boolean') {
        return val;
    } else if (typeof val === 'number') {
        return Boolean(val);
    } else if (typeof val === 'string') {
        return val.length > 0;
    } else {
        return fallback;
    }
}

/**
 * Parse a value to an object
 * @param {any} val
 * @param {object} fallback
 * @returns {object}
 */
export function parseObject(val, fallback = {}) {
    if (typeof val === 'object' && val !== null) {
        return val;
    } else if (typeof val === 'string') {
        try {
            return JSON.parse(val);
        } catch (error) {
            return fallback;
        }
    } else {
        return fallback;
    }
}

/**
 * Parse a value to an array
 * @param {any} val
 * @param {Array} fallback
 * @returns {Array}
 */
export function parseArray(val, fallback = []) {
    if (Array.isArray(val)) {
        return val;
    } else if (typeof val === 'string') {
        try {
            return JSON.parse(val);
        } catch (error) {
            return fallback;
        }
    } else {
        return fallback;
    }
}

/**
 * Parse a value to a date
 * @param {any} val
 * @param {Date} fallback
 * @returns {Date}
 */
export function parseDate(val, fallback = new Date()) {
    if (val instanceof Date) {
        return val;
    } else if (typeof val === 'string') {
        return new Date(val);
    } else {
        return fallback;
    }
}

/**
 * Parse a value to a date
 * @param {number|string} val
 * @param {Date} fallback
 * @returns {Date}
 */
export function parseUnixTimestamp(val, fallback = new Date()) {
    if (val instanceof Date) {
        return val;
    } else if (typeof val === 'string' || typeof val === 'number') {
        return new Date(Number(val) * 1000);
    } else {
        return fallback;
    }
}
