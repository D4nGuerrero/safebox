import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/safebox/',
  test: {
    environment: 'jsdom',
    environmentOptions: {
      jsdom: { url: 'http://localhost:5173/safebox/', pretendToBeVisual: true },
    },
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
    env: { VITE_DROPBOX_APP_KEY: 'test-app-key' },
  },
});
