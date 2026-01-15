import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from '@tailwindcss/vite';

const isDev = process.env.NODE_ENV;
const serverUrl = 'http://localhost:8001';
const outDir = path.join(import.meta.dirname, '..', 'server', 'web');

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        VitePWA({
            // TODO: Enable PWA later
            disable: true,
            injectRegister: null,
            workbox: {
                runtimeCaching: [],
            },
            mode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
            registerType: 'autoUpdate',
            base: '/',
            srcDir: 'src',
            filename: 'sw.ts',
            strategies: 'injectManifest',
            includeAssets: ['/favicon.svg', '/icon-192.png', '/icon-512.png'],
            manifest: {
                name: 'Reference',
                short_name: 'Reference',
                description: 'A simple web application to interact with Ollama.',
                orientation: 'portrait-primary',
                display: 'standalone',
                start_url: '/',
                background_color: '#222222',
                icons: [
                    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
                ],
            },
        }),
    ],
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
