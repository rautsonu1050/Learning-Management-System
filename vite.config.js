import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    open: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (!normalized.includes('node_modules')) return undefined;

          if (
            normalized.includes('node_modules/recharts') ||
            normalized.includes('node_modules/d3-') ||
            normalized.includes('node_modules/victory-')
          ) {
            return 'vendor-charts';
          }
          if (normalized.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (normalized.includes('node_modules/qrcode')) {
            return 'vendor-qr';
          }
          return 'vendor';
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.js',
    env: {
      VITE_USE_MOCK_DATA: 'true',
    },
    include: [
      'tests/unit/**/*.test.{js,jsx}',
      'tests/component/**/*.test.{js,jsx}',
      'tests/integration/**/*.test.{js,jsx}',
    ],
    exclude: ['tests/e2e/**', 'node_modules/**'],
  },
});