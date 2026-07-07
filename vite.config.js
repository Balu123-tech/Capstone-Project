import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Proxy strategy:
 *   Browser calls  : /v1/books
 *   Vite proxy strips /v1 prefix → forwards: http://localhost:8080/books
 *   Spring Boot context-path=/v1 maps: /v1/books → BookController
 *
 * Wait — Spring Boot context-path ADDS /v1, so the server receives the full
 * path including /v1. We must NOT strip it. Keep the path as-is.
 *
 *   Browser: /v1/books  → proxy → http://localhost:8080/v1/books  ✓
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/v1': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
