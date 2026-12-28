import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/**
 * Standalone React.js (Vite) build of the Trajectory Training & Consultancy site.
 *
 * `@/*` resolves from the client root (so existing `@/lib/...` and `@/components/...`
 * imports keep working), and `@trajectory/shared` points at the vendored shared
 * modules under src/shared — no monorepo parent is required.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('.', import.meta.url)),
      '@trajectory/shared': fileURLToPath(new URL('./src/shared/index.ts', import.meta.url)),
    },
  },
  server: { port: 5173 },
  preview: { port: 4173 },
  build: { outDir: 'dist', sourcemap: false },
  test: {
    environment: 'node',
    include: ['**/*.test.ts', '**/*.test.tsx'],
    exclude: ['node_modules/**', 'dist/**'],
    passWithNoTests: true,
  },
});
