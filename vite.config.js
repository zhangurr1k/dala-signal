import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const pages = ['index', 'lineup', 'schedule', 'map', 'seats', 'tickets'];

export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(import.meta.dirname, `${p}.html`)])),
    },
  },
  server: { port: 5173 },
});
