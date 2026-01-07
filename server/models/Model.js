import { parseString, parseBoolean, parseNumber, parseDate, parseArray, parseObject } from '../lib/common.js';

export class Model {
    id = '';
    isEnabled = true;
    name = '';
    family = '';
    provider = '';
    size = NaN;
    features = [];
    settings = {};
    createdAt = new Date();

    /**
     * Parse a database row to a model
     * @param {object} row
     * @returns {Model}
     */
    static parseRow(row) {
        const model = new Model();

        model.id = parseString(row.id);
        model.isEnabled = parseBoolean(row.is_enabled);
        model.name = parseString(row.name);
        model.family = parseString(row.family);
        model.provider = parseString(row.provider);
        model.size = parseNumber(row.size);
        model.features = parseArray(row.features);
        model.settings = parseObject(row.settings);
        model.createdAt = parseDate(row.created_at);
        return model;
    }
}
