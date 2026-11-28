import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Local-only dev server; no proxy, no external services.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
});
