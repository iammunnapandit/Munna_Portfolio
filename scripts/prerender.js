// Runs after the build. Writes the portfolio's words into index.html, so search engines
// and slow phones get a finished page instead of an empty one.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const temp = resolve('node_modules/.prerender');
await build({ configFile: false, logLevel: 'warn', plugins: [react()], build: { ssr: 'src/prerender.jsx', outDir: temp, emptyOutDir: true, copyPublicDir: false } });
const { html } = await import(pathToFileURL(resolve(temp, 'prerender.js')).href);
const page = resolve('dist/client/index.html');
const before = readFileSync(page, 'utf8');
const after = before.replace('<div id="root"></div>', () => `<div id="root">${html()}</div>`);
if (after === before) throw new Error('index.html has no empty <div id="root"></div> to fill');
writeFileSync(page, after);
rmSync(temp, { recursive: true, force: true });
console.log(`index.html now has the page in it (${Math.round(after.length / 1024)} KB)`);
