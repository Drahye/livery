import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative asset paths, so the build runs from a GitHub Pages subfolder.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 4710, strictPort: true },
});
