import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative asset paths, so the build runs from a GitHub Pages subfolder.
export default defineConfig({
  base: './',
  plugins: [react()],
  // The studio, and the page inside each phone of its preview.
  build: { rollupOptions: { input: ['index.html', 'phone.html'] } },
  server: { port: 4710, strictPort: true },
});
