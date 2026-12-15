import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The orbit (black hole site) is a separate static page in public/orbit/.
// GitHub Pages serves /orbit/ → orbit/index.html on its own, but Vite's local servers
// would hand that address to the React app instead, so point them at the right file.
function orbitPage() {
  const rewrite = (req, _res, next) => {
    const path = req.url.split(/[?#]/)[0];
    if (path === '/orbit' || path === '/orbit/') req.url = '/orbit/index.html' + req.url.slice(path.length);
    next();
  };
  return {
    name: 'orbit-page',
    configureServer: (server) => { server.middlewares.use(rewrite); },
    configurePreviewServer: (server) => { server.middlewares.use(rewrite); },
  };
}

// Static build for GitHub Pages. Everything in public/ (the orbit site, photos,
// résumé PDF, favicon, 404) is copied to dist/ untouched.
export default defineConfig({
  plugins: [orbitPage(), react()],
  base: '/',
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        // keep three.js in its own cached chunk
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('@react-three')) return 'three';
        },
      },
    },
  },
});
