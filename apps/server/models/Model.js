import { parseString, parseBoolean, parseNumber, parseDate } from '../lib/common.js';

export class Model {
    id = '';
    isEnabled = true;
    name = '';
    family = '';
    size = NaN;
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
        model.size = parseNumber(row.size);
        model.createdAt = parseDate(row.created_at);
        return model;
    }
}
