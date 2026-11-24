import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { setupApiMiddlewares } from './src/server/apiMiddleware';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'omniway-api-server',
      configureServer(server) {
        setupApiMiddlewares(server.middlewares);
      },
      configurePreviewServer(server) {
        setupApiMiddlewares(server.middlewares);
      },
    },
  ],
  server: {
    port: 5173,
    open: false,
    host: true,
  },
  preview: {
    port: 5173,
    host: true,
  },
});
