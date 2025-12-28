import db from '../services/pg.service.js';

/**
 * Execute a function within a database transaction that is always rolled back.
 * @param {Function} fn - Function to execute within the transaction
 * @returns {Promise<void>}
 */
export async function withTransaction(fn) {
    try {
        await db.ref().query('BEGIN');
        await fn();
        await db.ref().query('ROLLBACK');
    } finally {
        await db.close();
    }
}
