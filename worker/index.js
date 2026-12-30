// The backend of munnakumar.in. Files (portfolio, wedding, pictures, scripts) are served by Cloudflare
// before this runs; only the addresses in wrangler.jsonc's run_worker_first come here.
import * as db from './db.js';
import { admin, auth, signIn } from './auth.js';
import { api } from './api.js';
import { esc, h } from './html.js';
import { info, updated } from './info.js';
import { mailAction, mailPage, mailReady } from './mail.js';
import { open } from './readers.js';
import { tools } from './tools.js';
import { feed, latest, listPage, notFound, postPage, sitemap } from './pages.js';
import { adsId, baseHeaders, file, render } from './shell.js';

const plain = (body, type, status = 200) => new Response(body, { status, headers: { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'public, max-age=600' } });
const move = (to, status = 301) => new Response(null, { status, headers: { location: to } });
// The invitation. A link such as /wedding?to=Sharma+ji shows that name in the WhatsApp preview too.
async function wedding(env, url) {
  let html = await file(env, url, '/wedding');
  const guest = [...(url.searchParams.get('to') ?? '').replace(/\s+/g, ' ').trim()].slice(0, 65).join('');
  const hindi = url.searchParams.get('lang') === 'hi';
  const set = (name, value) => { html = html.replace(new RegExp(`(<meta property="${name}" content=")[^"]*`), (_, start) => start + esc(value)); };
  if (guest) set('og:title', hindi ? `${guest}, आप सादर आमंत्रित हैं` : `${guest}, you are invited`);
  else if (hindi) set('og:title', 'मुन्ना और रानी • 27 फ़रवरी 2027');
  if (hindi) set('og:description', 'तिलक 24 फ़रवरी और शुभ विवाह 27 फ़रवरी 2027, सिवान, बिहार। आप सपरिवार सादर आमंत्रित हैं।');
  return new Response(html, { headers: { ...baseHeaders, 'x-robots-tag': 'noindex' } });
}
const secret = { 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'x-robots-tag': 'noindex' };

async function home(env, url) {
  const [html, { posts }, s] = await Promise.all([file(env, url, '/'), db.listPosts(env, { limit: 3 }), db.settings(env)]);
  const pub = adsId(s);
  const tags = h`${pub && h`<meta name="google-adsense-account" content="ca-${pub}" />`}${s.google && h`<meta name="google-site-verification" content="${s.google}" />`}`.html;
  return new Response(html.replace('</head>', () => `${tags}</head>`).replace('<!--latest-->', () => latest(posts)), { headers: baseHeaders });
}

async function picture(request, env, ctx, key) {
  const cache = globalThis.caches?.default;
  const hit = await cache?.match(request);
  if (hit) return hit;
  const { value, metadata } = await env.MEDIA.getWithMetadata(key, 'stream');
  if (!value) return plain('Not found', 'text/plain', 404);
  const r = new Response(value, { headers: { 'content-type': metadata?.type ?? 'image/webp', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
  if (cache && request.method === 'GET') ctx.waitUntil(cache.put(request, r.clone()));
  return r;
}

async function blog(request, env, url, path) {
  const s = await db.settings(env);
  const missing = () => render(env, url, notFound(), s, { status: 404 });
  const page = Math.min(1000, Math.max(1, Math.floor(Number(url.searchParams.get('page')) || 1)));
  if (path === '/blog') {
    const q = (url.searchParams.get('q') ?? '').trim().slice(0, 80);
    const [found, topics] = await Promise.all([db.listPosts(env, { page, q }), db.topics(env)]);
    if (page > 1 && !found.posts.length) return missing();
    return render(env, url, listPage(env.SITE, { ...found, page, topics, q }), s);
  }
  const topicSlug = path.match(/^\/blog\/topic\/([a-z0-9-]+)$/)?.[1];
  if (topicSlug) {
    const [found, topics] = await Promise.all([db.listPosts(env, { page, topic: topicSlug }), db.topics(env)]);
    const topic = topics.find((t) => t.topic_slug === topicSlug);
    return topic && found.posts.length ? render(env, url, listPage(env.SITE, { ...found, page, topics, topic, q: '' }), s) : missing();
  }
  if (/^\/blog\/mail\/(confirm|stop)$/.test(path)) return render(env, url, await mailPage(env, path.split('/').pop(), url.searchParams.get('t') ?? ''), null, { headers: { ...secret, 'referrer-policy': 'no-referrer' } });
  const slug = path.match(/^\/blog\/([a-z0-9-]+)$/)?.[1];
  if (!slug) return missing();
  if (url.searchParams.has('preview') && await admin(request, env)) {
    const post = await db.anyPost(env, slug);
    return post ? render(env, url, postPage(env.SITE, post, await db.related(env, post), { preview: true, series: await db.seriesOf(env, post.series) }), null, { headers: secret }) : missing();
  }
  const post = await db.livePost(env, slug);
  if (post) {
    const talk = s.comments !== 'off';
    const [related, series, comments] = await Promise.all([db.related(env, post), db.seriesOf(env, post.series), talk ? db.shownComments(env, post.id) : []]);
    return render(env, url, postPage(env.SITE, post, related, { series, comments, talk, mail: mailReady(env) }), s);
  }
  const now = await db.movedTo(env, slug);
  return now ? move(`/blog/${now}`) : missing();
}

async function answer(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : '/';
  const site = new URL(env.SITE);
  if (`www.${url.hostname}` === site.hostname) return move(site.origin + url.pathname + url.search);

  if (path.startsWith('/auth/')) return auth(request, env, url);
  if (path.startsWith('/api/open/')) return open(request, env, url, path.slice(10));
  if (path.startsWith('/blog/mail/') && request.method === 'POST') return mailAction(request, env, url, path);
  if (path.startsWith('/api/')) {
    if (import.meta.env.DEV && path === '/api/latest') return plain(latest((await db.listPosts(env, { limit: 3 })).posts), 'text/html');
    return await admin(request, env) ? api(request, env, url, ctx) : Response.json({ error: 'Your sign-in has ended. Sign in again in a new tab, then come back and save.' }, { status: 401 });
  }
  if (!['GET', 'HEAD'].includes(request.method)) return plain('Not allowed', 'text/plain', 405);
  if (path.startsWith('/media/')) return picture(request, env, ctx, path.slice(7));
  if (path !== url.pathname) return move(path + url.search);

  if (path === '/') return url.searchParams.has('to') ? move(`/wedding${url.search}`, 302) : home(env, url);
  if (path === '/wedding') return wedding(env, url);
  if (path === '/admin' || path.startsWith('/admin/')) {
    if (await admin(request, env)) return new Response(await file(env, url, '/desk'), { headers: { ...baseHeaders, ...secret } });
    return render(env, url, { title: 'Blog desk', description: '', path, noindex: true, body: signIn(env, url) }, null, { headers: secret });
  }
  if (path === '/blog' || path.startsWith('/blog/')) return blog(request, env, url, path);
  if (path === '/robots.txt') return plain(`User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /auth/\n\nSitemap: ${env.SITE}/sitemap.xml\n`, 'text/plain');
  if (path === '/sitemap.xml') { const [posts, topics] = await Promise.all([db.forSitemap(env), db.topics(env)]); return plain(sitemap(env.SITE, posts, topics, updated, Object.keys(tools).filter((t) => t !== '/tools')), 'application/xml'); }
  if (path === '/rss.xml') return plain(feed(env.SITE, await db.forFeed(env)), 'application/xml');
  const s = await db.settings(env);
  if (path === '/ads.txt') return adsId(s) ? plain(`google.com, ${adsId(s)}, DIRECT, f08c47fec0942fa0\n`, 'text/plain') : plain('Not found', 'text/plain', 404);
  if (tools[path]) return render(env, url, tools[path](env.SITE), s);
  if (info[path]) return render(env, url, info[path](env.SITE, s), s);
  return render(env, url, notFound(), s, { status: 404 });
}

export default {
  async fetch(request, env, ctx) {
    const r = await answer(request, env, ctx);
    // A test address such as something.workers.dev must not compete with the real site in Google.
    if (new URL(request.url).hostname === new URL(env.SITE).hostname) return r;
    const copy = new Response(r.body, r);
    copy.headers.set('x-robots-tag', 'noindex');
    return copy;
  },
};
