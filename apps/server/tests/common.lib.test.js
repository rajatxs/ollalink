import { describe, it, expect } from 'vitest';
import { parseString, parseNumber, parseBoolean, parseArray, parseDate, parseObject, parseUnixTimestamp } from '../lib/common.js';

describe('Common Library', () => {
    it('should parse strings correctly', () => {
        expect(parseString('hello')).toBe('hello');
        expect(parseString(123)).toBe('123');
        expect(parseString(true)).toBe('Yes');
        expect(parseString(false)).toBe('No');
        expect(parseString(null, 'fallback')).toBe('fallback');
    });

    it('should parse numbers correctly', () => {
        expect(parseNumber('123')).toBe(123);
        expect(parseNumber(123)).toBe(123);
        expect(parseNumber(true)).toBe(1);
        expect(parseNumber(false)).toBe(0);
        expect(parseNumber(null, 42)).toBe(42);
    });

    it('should parse booleans correctly', () => {
        expect(parseBoolean('true')).toBe(true);
        expect(parseBoolean('false')).toBe(false);
        expect(parseBoolean(true)).toBe(true);
        expect(parseBoolean(false)).toBe(false);
        expect(parseBoolean(1)).toBe(true);
        expect(parseBoolean(0)).toBe(false);
        expect(parseBoolean(null, true)).toBe(true);
        expect(parseBoolean(undefined, false)).toBe(false);
    });

    it('should parse arrays correctly', () => {
        expect(parseArray('[1,2,3]')).toEqual([1, 2, 3]);
        expect(parseArray(null, [1, 2])).toEqual([1, 2]);
        expect(parseArray('["a","b","c"]')).toEqual(['a', 'b', 'c']);
    });

    it('should parse dates correctly', () => {
        expect(parseDate('2023-01-01')).toEqual(new Date('2023-01-01'));
        expect(parseDate(null, new Date('2023-12-31'))).toEqual(new Date('2023-12-31'));
    });

    it('should parse objects correctly', () => {
        expect(parseObject('{"key":"value"}')).toEqual({ key: 'value' });
        expect(parseObject(null, { fallback: 'value' })).toEqual({ fallback: 'value' });
    });

    it('should parse unix timestamps correctly', () => {
        expect(parseUnixTimestamp('1672531200')).toEqual(new Date(1672531200 * 1000));
    });
});
