import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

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

// Security headers for every published page. GitHub Pages can't send real HTTP headers, so the policy
// goes in a <meta> tag, added only to the built pages (the dev server needs inline scripts of its own).
// Only this site's own scripts may run (plus the small inline theme script on each page, allowed by
// its exact hash, recomputed on every build), fonts come only from Google Fonts, and the page can't
// be pointed at another site's code, forms or plugins.
function securityPolicy() {
  let outDir;
  return {
    name: 'security-policy',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir; },
    closeBundle() {
      // the orbit's own script and styles keep fixed names, so stamp them with a content version:
      // after an update, browsers fetch the new files at once instead of reusing a cached copy
      const orbitHtml = path.resolve(outDir, 'orbit/index.html');
      if (fs.existsSync(orbitHtml)) {
        let html = fs.readFileSync(orbitHtml, 'utf8');
        for (const asset of ['assets/css/style.css', 'assets/js/main.js']) {
          const v = crypto.createHash('sha256').update(fs.readFileSync(path.resolve(outDir, asset))).digest('hex').slice(0, 10);
          html = html.split(`../${asset}"`).join(`../${asset}?v=${v}"`);
        }
        fs.writeFileSync(orbitHtml, html);
      }
      for (const page of ['index.html', 'orbit/index.html', '404.html']) {
        const file = path.resolve(outDir, page);
        if (!fs.existsSync(file)) continue;
        let html = fs.readFileSync(file, 'utf8');
        const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
          .map((m) => `'sha256-${crypto.createHash('sha256').update(m[1]).digest('base64')}'`);
        const csp = [
          "default-src 'self'",
          `script-src 'self' ${hashes.join(' ')}`.trim(),
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",   // animations set inline styles
          "font-src 'self' https://fonts.gstatic.com",
          "img-src 'self' data: blob:",
          "connect-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'none'",
          'upgrade-insecure-requests',
        ].join('; ');
        const tags = `<meta http-equiv="Content-Security-Policy" content="${csp}" />\n  <meta name="referrer" content="strict-origin-when-cross-origin" />\n  `;
        html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\s*/g, '').replace(/(<meta charset[^>]*>\s*)/i, `$1${tags}`);
        fs.writeFileSync(file, html);
      }
    },
  };
}

// Static build for GitHub Pages. Everything in public/ (the orbit site, photos,
// résumé PDF, favicon, 404) is copied to dist/ untouched.
export default defineConfig({
  plugins: [orbitPage(), react(), securityPolicy()],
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
