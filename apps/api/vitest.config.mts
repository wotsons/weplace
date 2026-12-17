import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// Testes unitários: rápidos, sem banco.
export default defineConfig({
  plugins: [swc.vite({ module: { type: 'es6' } })],
  test: {
    include: ['src/**/*.spec.ts'],
    environment: 'node',
  },
});
