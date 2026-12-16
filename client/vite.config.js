import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The dev server runs on port 3000 and proxies /api to the Express server.
// Preview hostnames are allowed per process through Vite's
// __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS environment variable, not here.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
});
