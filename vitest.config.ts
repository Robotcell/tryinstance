import { defineConfig } from 'vitest/config';
import swc from 'unplugin-swc';

export default defineConfig({
  plugins: [
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 15000,
    include: [
      'apps/**/*.{test,spec}.{ts,tsx}',
      'apps/**/*.e2e-spec.ts',
      'packages/**/*.{test,spec}.{ts,tsx}',
    ],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.agents/**',
      '**/.turbo/**',
      '**/.next/**',
      '**/e2e/**',
    ],
  },
});
