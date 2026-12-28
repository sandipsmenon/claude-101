import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // One .env file at the repository root serves both applications.
  envDir: '../..',
  server: {
    port: 5173,
    // The backend's CORS configuration names this port, so never pick another silently.
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    env: { VITE_API_BASE_URL: 'http://api.test' },
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
  },
});
