import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { fileURLToPath } from 'url';

// ESM doesnt give us __dirname out of the box so recreate it from import.meta.url
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // using tailwind v4 vite plugin directly instead of postcss/autoprefixer config
  plugins: [react(), tailwindcss()],

  // "@" shortcut points to src/ so imports dont get messy with ../../../
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // vitest setup - jsdom fakes a browser DOM so component tests can run in node
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    globals: true,
  },
});
