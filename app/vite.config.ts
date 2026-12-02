import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    root: 'app',
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [svelte(), react()],
    build: {
      outDir: '../dist',
      emptyOutDir: true,
      sourcemap: false,
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('pdfjs-dist') || id.includes('jspdf')) {
                return 'vendor-pdf';
              }
              if (id.includes('fabric') || id.includes('html2canvas')) {
                return 'vendor-canvas';
              }
              if (
                id.includes('react') ||
                id.includes('lucide-react') ||
                id.includes('socket.io-client')
              ) {
                return 'vendor-core';
              }
            }
            return undefined;
          },
        },
      },
    },
    define: {
      'import.meta.env.CDN_URL': JSON.stringify(env.CDN_URL || ''),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
  };
});
