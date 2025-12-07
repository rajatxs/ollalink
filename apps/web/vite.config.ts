import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const isDev = process.env.NODE_ENV;
const serverUrl = 'http://localhost:8001';
const outDir = path.join(import.meta.dirname, '..', 'server', 'web');

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tailwindcss()],
    build: { outDir },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    server: {
        proxy: {
            '/api': isDev ? serverUrl : '/',
        },
    },
});
