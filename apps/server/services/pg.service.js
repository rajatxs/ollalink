import postgres from 'pg';
import config from '../lib/config.js';

/** @type {postgres.Pool} */
var pgInstance;

export default {
    /**
     * Returns the database instance
     * @returns {postgres.Pool}
     */
    ref() {
        if (pgInstance) {
            return pgInstance;
        } else {
            pgInstance = new postgres.Pool({
                connectionString: config.postgresUrl,
                ssl: false,
            });

            return pgInstance;
        }
    },

    /**
     * Closes the database connection pool
     * @returns {Promise<void>}
     */
    async close() {
        if (pgInstance) {
            await pgInstance.end();
            pgInstance = undefined;
        }
    },
};
