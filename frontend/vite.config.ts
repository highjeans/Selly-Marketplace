import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(async ({ mode }) => {
    process.env = loadEnv(mode, process.cwd(), 'VITE_');
    console.log(process.env);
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
    };
});
