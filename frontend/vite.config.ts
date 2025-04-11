import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(async ({ mode }) => {
    process.env = loadEnv(mode, process.cwd(), 'VITE_');
    await import('./src/lib/env');

    return {
        plugins: [react(), tailwindcss()],
        resolve: {
            alias: {
                '@': new URL('./src', import.meta.url).pathname,
            },
        },
        define: {
            'process.env': process.env,
        },
        server: {
            allowedHosts: ['e661-86-15-108-45.ngrok-free.app'],
        },
    };
});
