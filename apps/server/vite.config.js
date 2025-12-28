import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        globals: false,
        pool: 'threads',
        testTimeout: 10000,
        setupFiles: ['./tests/setup.js'],
        include: ['tests/**/*.test.js'],
        reporters: ['default'],
    },
});
