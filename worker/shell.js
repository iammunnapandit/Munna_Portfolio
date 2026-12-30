// Puts a page into the built shell (shell.html), with the header and footer every page shares.
import { h, raw, esc, jsonld } from './html.js';
import { person } from '../src/content.js';

let built; // the shell never changes while a deployed Worker is running
export async function file(env, url, path) {
  const r = await env.ASSETS.fetch(new Request(new URL(path, url.origin)));
  if (!r.ok) throw new Error(`Missing ${path}`);
  return r.text();
}
async function shell(env, url) {
  if (built && !import.meta.env.DEV) return built;
  built = await file(env, url, '/shell');
  return built;
}

export const baseHeaders = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'public, max-age=0, must-revalidate',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
};
export const adsId = (s) => (/^pub-\d{10,20}$/.test(s?.adsense ?? '') ? s.adsense : '');

export function headTags(site, page, settings) {
  const { title, description, path, image, type = 'website', lang = 'en', noindex, ads, extra, data } = page;
  const address = site + path;
  const pub = adsId(settings);
  return h`<title>${title}</title>
    <meta name="description" content="${description}" />
    ${noindex ? h`<meta name="robots" content="noindex" />` : h`<meta name="robots" content="max-image-preview:large" /><link rel="canonical" href="${address}" />`}
    <meta property="og:site_name" content="Munna Kumar" />
    <meta property="og:type" content="${type}" />
    <meta property="og:url" content="${address}" />
    <meta property="og:title" content="${page.shareTitle ?? title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:locale" content="${lang === 'hi' ? 'hi_IN' : 'en_IN'}" />
    <meta property="og:image" content="${site + (image || '/images/share.jpg')}" />
    <meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    ${pub && h`<meta name="google-adsense-account" content="ca-${pub}" />`}
    ${pub && ads && !noindex && raw(`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${pub}" crossorigin="anonymous"></script>`)}
    ${extra}${(data ?? []).map(jsonld)}`;
}

const links = [['Portfolio', '/'], ['Blog', '/blog'], ['Tools', '/tools'], ['About', '/about'], ['Contact', '/contact']];

const header = (here) => h`<a class="skip" href="#main">Skip to the page</a>
<header class="top"><div class="wrap">
  <a class="logo" href="/" aria-label="Munna Kumar, home page">MK</a>
  <nav id="links" aria-label="Main">${links.map(([label, to]) => h`<a href="${to}"${here === to && raw(' aria-current="page"')}>${label}</a>`)}</nav>
  <a class="round" href="/blog#search" data-search aria-label="Search the blog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500" /><path d="m15.500 15.500 5 5" /></svg></a>
  <button class="round" data-theme-button aria-label="Switch between light and dark paper"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="moon" d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z" /><path class="sun-icon" d="M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9M12 2v1.500M12 20.500V22M2 12h1.500M20.500 12H22M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1" /></svg></button>
  <button class="round menu" aria-expanded="false" aria-controls="links" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path class="bars" d="M4 7h16M4 12h16M4 17h16" /><path class="cross" d="M5 5l14 14M19 5 5 19" /></svg></button>
</div>
<div class="progress" aria-hidden="true"><i></i><svg viewBox="0 0 64 24" stroke="#15131c" stroke-width="2.500" stroke-linejoin="round"><path d="M2 12 15 4h41v16H15z" fill="#ffc629" /><path d="M2 12 15 4v16z" fill="#fff" /><path d="M50 4h9a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-9z" fill="#ffb3cb" /></svg></div>
</header>`;

const footer = h`<footer class="end"><div class="wrap">
  <p class="end-name">Munna Kumar</p>
  <ul class="end-links"><li><a href="/">Portfolio</a></li><li><a href="/blog">Blog</a></li><li><a href="/tools">Tools</a></li><li><a href="/about">About</a></li><li><a href="/contact">Contact</a></li><li><a href="/privacy">Privacy</a></li><li><a href="/terms">Terms</a></li></ul>
  <ul class="end-links"><li><a href="${person.linkedin}" rel="me noopener" target="_blank">LinkedIn</a></li><li><a href="${person.github}" rel="me noopener" target="_blank">GitHub</a></li><li><a href="${person.youtube}" rel="me noopener" target="_blank">YouTube</a></li><li><a href="/rss.xml">RSS</a></li></ul>
  <p class="end-small">© 2026 Munna Kumar</p>
</div></footer>`;

export async function render(env, url, page, settings, { status = 200, headers = {} } = {}) {
  const html = await shell(env, url);
  const body = h`${header(page.here)}<main id="main">${page.body}</main>${footer}`.html;
  const out = html
    .replace('<html lang="en">', () => `<html lang="${esc(page.lang ?? 'en')}">`)
    .replace('<!--head-->', () => headTags(env.SITE, page, settings).html)
    .replace('<!--body-->', () => body);
  return new Response(out, { status, headers: { ...baseHeaders, ...headers } });
}
