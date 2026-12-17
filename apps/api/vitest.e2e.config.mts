import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// Testes e2e: sobem um Postgres + PostGIS real em contêiner (Testcontainers).
export default defineConfig({
  plugins: [swc.vite({ module: { type: 'es6' } })],
  test: {
    include: ['test/**/*.e2e-spec.ts'],
    environment: 'node',
    globalSetup: ['test/global-setup.ts'],
    hookTimeout: 120_000,
    testTimeout: 30_000,
    // Um único banco compartilhado: arquivos rodam em sequência.
    fileParallelism: false,
  },
});
