import { parseString, parseNumber, parseBoolean, parseDate } from '../lib/common.js';

/** User report model */
export class UserReport {
    id = '';
    sid = 0;
    section = '';
    reason = '';
    notes = '';
    isResolved = false;
    refId = '';
    userId = '';
    createdAt = new Date();

    /**
     * Parse a database row to a user report
     * @param {object} row
     * @returns {UserReport}
     */
    static parseRow(row) {
        const report = new UserReport();

        report.id = parseString(row.id);
        report.sid = parseNumber(row.sid);
        report.section = parseString(row.section);
        report.reason = parseString(row.reason);
        report.notes = parseString(row.notes);
        report.isResolved = parseBoolean(row.is_resolved);
        report.refId = parseString(row.ref_id);
        report.userId = parseString(row.user_id);
        report.createdAt = parseDate(row.created_at);
        return report;
    }
}
