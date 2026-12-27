import { cpSync, readFileSync, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpeg': 'image/jpeg', '.woff2': 'font/woff2', '.ics': 'text/calendar' };

// The wedding site in /wedding is plain HTML. Serve it untouched while developing
// and copy it as it is into the build, so munnakumar.in/wedding keeps working.
function weddingSite() {
  const root = resolve('wedding');
  return {
    name: 'wedding-site',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = decodeURIComponent(req.url.split('?')[0]);
        if (path !== '/wedding' && !path.startsWith('/wedding/')) return next();
        let file = join(root, path.slice('/wedding'.length));
        if (!file.startsWith(root)) return next();
        if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
        if (!existsSync(file)) return next();
        res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
        res.end(readFileSync(file));
      });
    },
    closeBundle() { if (this.environment.name === 'client') cpSync(root, resolve('dist/client/wedding'), { recursive: true }); },
  };
}

export default defineConfig({
  plugins: [weddingSite(), react(), cloudflare()],
  environments: {
    client: {
      build: {
        chunkSizeWarningLimit: 1500,
        // index: the portfolio. shell: every blog page. desk: where posts are written.
        rolldownOptions: { input: { index: 'index.html', shell: 'shell.html', desk: 'desk.html' } },
      },
    },
  },
});
