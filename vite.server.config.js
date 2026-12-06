import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    ssr: 'server/index.js',
    outDir: 'dist-server',
    rollupOptions: {
      external: ['electron', 'fs', 'path', 'os', 'url']
    }
  }
});
