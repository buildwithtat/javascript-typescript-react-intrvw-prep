import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const workspaceRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  esbuild: {
    jsx: 'automatic',
  },
  define: {
    __WINDOWS_USERNAME__: JSON.stringify(process.env.USERNAME || 'Guest'),
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(workspaceRoot, 'index.html'),
        practice: resolve(workspaceRoot, 'practice.html'),
      },
    },
  },
});
