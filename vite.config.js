import { ocrAssets } from './scripts/ocr-assets.mjs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), {
    // Keep the compatibility JSON as the sole source, but split its browser chunks.
    name: 'formzilo-locale',
    enforce: 'pre',
    transform(source, id) {
      const locale = id.match(/translations\.json\?locale=(en|ta|hi)$/)?.[1];
      if (locale) return JSON.stringify(JSON.parse(source)[locale]);
    },
  }, !isSsrBuild && ocrAssets(), {
    name: 'preview-prerendered-routes',
    configurePreviewServer(server) {
      // Match directory indexes on direct visits and same-tab handoff refreshes.
      server.middlewares.use((req, _res, next) => {
        if (req.headers.accept?.includes('text/html')) {
          req.url = req.url.replace(/^(\/[a-z0-9-]+(?:\/[a-z0-9-]+)*)(?=\?|$)/, '$1/');
        }
        next();
      });
    },
  }],
  ssr: {
    noExternal: ['react-helmet-async', 'react-easy-crop', 'lucide-react'],
  },
  build: {
    target: 'es2020',
    manifest: !isSsrBuild,
    cssTarget: 'chrome90',
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: isSsrBuild
      ? undefined
      : {
          output: {
            manualChunks(id) {
              if (id.includes('node_modules')) {
                if (id.includes('pdf-lib')) return 'pdf-vendor';
                if (id.includes('jszip')) return 'zip-vendor';
                if (id.includes('heic2any')) return 'heic-vendor';
                if (id.includes('react-easy-crop')) return 'crop-vendor';
                if (
                  id.includes('react-dom') ||
                  id.includes('react-router') ||
                  id.includes('react-helmet-async') ||
                  id.includes('/react/')
                ) {
                  return 'react-vendor';
                }
              }
              if (id.includes('/src/data/studentToolContent.js')) {
                return 'student-content';
              }
            },
          },
        },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/tests/**/*.test.{js,jsx}'],
  },
}));
