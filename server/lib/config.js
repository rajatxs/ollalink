import { resolve } from 'path';

export default {
    /**
     * Check if we're in development mode
     * @returns {boolean}
     */
    get isDev() {
        return process.env.NODE_ENV === 'development';
    },

    /**
     * Server hostname
     * @type {string}
     */
    get hostname() {
        return process.env.OL_HOSTNAME || '127.0.0.1';
    },

    /**
     * Server port
     * @type {number}
     */
    get port() {
        return Number(process.env.OL_PORT) || 8001;
    },

    /**
     * Ollama server URL
     * @type {string}
     */
    get ollamaServerUrl() {
        return process.env.OL_OLLAMA_SERVER_URL || 'http://127.0.0.1:11434/api';
    },

    /**
     * Ollama server API key
     * @type {string}
     */
    get ollamaServerApiKey() {
        return process.env.OL_OLLAMA_API_KEY || '';
    },

    /**
     * Server public directory
     * @type {string}
     */
    get publicDir() {
        return resolve(process.env.OL_PUBLIC_DIR || 'web');
    },

    /**
     * Postgres URL
     * @type {string}
     */
    get postgresUrl() {
        return process.env.OL_POSTGRES_URL || 'postgres://localhost:5432/ollalink';
    },

    /**
     * Clerk publishable key
     * @type {string}
     */
    get clerkPublishableKey() {
        return process.env.CLERK_PUBLISHABLE_KEY || '';
    },

    /**
     * Clerk secret key
     * @type {string}
     */
    get clerkSecretKey() {
        return process.env.CLERK_SECRET_KEY || '';
    },

    /**
     * Tavily API key
     * @type {string}
     */
    get tavilyApiKey() {
        return process.env.TAVILY_API_KEY || '';
    },
};
