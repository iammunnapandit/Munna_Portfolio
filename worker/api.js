// What the blog desk talks to. Every address here needs the signed-in owner.
import * as db from './db.js';
import { mailReady, sendPost } from './mail.js';

const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
const fail = (message, status = 400) => json({ error: message }, status);
class Bad extends Error {}

const text = (v, max, name) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (s.length > max) throw new Bad(`${name} is too long. Keep it under ${max} characters.`);
  return s;
};
const whole = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));
const media = (v) => (typeof v === 'string' && /^\/media\/[\w-]+\.(webp|jpg|png|gif)$/.test(v) ? v : '');
const slug = (v) => (typeof v === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v) && v.length <= 90 ? v : '');

function clean(b) {
  const post = {
    slug: slug(b.slug), title: text(b.title, 200, 'The title'), description: text(b.description, 400, 'The description'), seo_title: text(b.seo_title, 200, 'The Google title'),
    focus: text(b.focus, 100, 'The main phrase'), lang: b.lang === 'hi' ? 'hi' : 'en', topic: text(b.topic, 50, 'The topic'), topic_slug: slug(b.topic_slug),
    cover: media(b.cover), cover_alt: text(b.cover_alt, 300, 'The picture description'), cover_w: whole(b.cover_w, 9999), cover_h: whole(b.cover_h, 9999), share_image: media(b.share_image),
    doc: typeof b.doc === 'string' ? b.doc : '', html: typeof b.html === 'string' ? b.html : '', toc: Array.isArray(b.toc) ? JSON.stringify(b.toc) : '[]', text: typeof b.text === 'string' ? b.text.slice(0, 120000) : '',
    words: whole(b.words, 1e6), minutes: Math.max(1, whole(b.minutes, 999)), status: b.status === 'published' ? 'published' : 'draft', publish_at: Number.isFinite(b.publish_at) ? b.publish_at : null,
    series: text(b.series, 60, 'The series name'), part: whole(b.part, 99),
  };
  if (!post.slug || post.slug === 'topic') throw new Bad('The link can have only small English letters, numbers and dashes.');
  if (post.doc.length + post.html.length + post.text.length > 1.7e6) throw new Bad('This post is too long for one page. Split it into two.');
  if (/<(script|iframe|object|embed|style|link|meta|base|form)\b/i.test(post.html)) throw new Bad('The post contains something that can’t be published.');
  if (post.status === 'published') {
    if (!post.title) throw new Bad('Give the post a title first.');
    if (!post.description) throw new Bad('Write a short description first. Google and the blog list show it.');
    if (!post.topic || !post.topic_slug) throw new Bad('Choose a topic first.');
    if (!post.words) throw new Bad('The post is empty.');
    if (/\[\[\s*Munna:/i.test(post.text)) throw new Bad('A note to you is still in the post. Look for [[Munna:');
    post.publish_at ??= Date.now();
  }
  return post;
}

// The first bytes say what a file really is, whatever its name claims.
function kind(b) {
  const at = (i, ...v) => v.every((x, n) => b[i + n] === x);
  if (at(0, 0xff, 0xd8, 0xff)) return ['jpg', 'image/jpeg'];
  if (at(0, 0x89, 0x50, 0x4e, 0x47)) return ['png', 'image/png'];
  if (at(0, 0x47, 0x49, 0x46, 0x38)) return ['gif', 'image/gif'];
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return ['webp', 'image/webp'];
  return null;
}
async function upload(request, env) {
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > 5e6) return fail('That picture is over 5 MB. Use a smaller one.');
  const type = kind(new Uint8Array(bytes, 0, Math.min(16, bytes.byteLength)));
  if (!type) return fail('That file isn’t a picture. Use JPG, PNG, WebP or GIF.');
  const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');
  const key = `${hash}.${type[0]}`;
  if (!(await env.MEDIA.getWithMetadata(key, 'stream')).metadata) await env.MEDIA.put(key, bytes, { metadata: { type: type[1], size: bytes.byteLength, at: Date.now() } });
  return json({ src: `/media/${key}` });
}

async function settings(request) {
  const b = await request.json();
  const adsense = (String(b.adsense ?? '').match(/pub-\d{10,20}/) ?? [''])[0];
  if (b.adsense?.trim() && !adsense) throw new Bad('That doesn’t look like an AdSense ID. It starts with pub- and then 16 numbers.');
  // Either the code alone or the whole meta tag from Search Console works.
  const google = (String(b.google ?? '').match(/content=["']([\w-]{20,100})["']/) ?? String(b.google ?? '').trim().match(/^([\w-]{20,100})$/) ?? [, ''])[1];
  if (b.google?.trim() && !google) throw new Bad('That doesn’t look like a Search Console code. Paste the whole tag Google gives you.');
  return { adsense, google, comments: b.comments === 'off' ? 'off' : 'on' };
}

// When a draft's link is still made from its title, two posts with the same title get a number at the end.
async function freeSlug(env, wanted, id = 0) {
  let free = wanted;
  for (let i = 2; await db.slugTaken(env, free, id); i++) free = `${wanted.slice(0, 85)}-${i}`;
  return free;
}

// Tells Bing and the other search engines that use IndexNow about a new or changed post straight away. Google doesn't use it; it reads the sitemap.
// The key isn't a secret: public/<key>.txt shows that this site is ours.
const KEY = 'a41c7e0b95d24f6f8e3b1d07c26a59f4';
async function announce(env, url, posts) {
  const live = posts.filter((p) => p?.status === 'published' && p.publish_at <= Date.now());
  if (!live.length || /^(localhost|127\.)/.test(url.hostname)) return;
  const urlList = [...new Set([...posts.map((p) => `${env.SITE}/blog/${p.slug}`), `${env.SITE}/blog`])];
  try {
    const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(env.SITE).hostname, key: KEY, urlList }) });
    console.log('IndexNow', r.status, urlList.join(' '));
  } catch (e) { console.error('IndexNow', e); }
}

export async function api(request, env, url, ctx) {
  const { method } = request;
  if (method !== 'GET') {
    if (request.headers.get('origin') !== url.origin) return fail('This request didn’t come from the blog desk.', 403);
    if (url.pathname !== '/api/media' && method !== 'DELETE' && !request.headers.get('content-type')?.startsWith('application/json')) return fail('Send JSON.', 415);
  }
  const [, , what, id] = url.pathname.split('/');
  try {
    if (what === 'posts' && !id) {
      if (method === 'GET') { const [posts, comments, blessings] = await Promise.all([db.adminList(env), db.waitingComments(env), db.waitingBlessings(env)]); return json({ posts, waiting: comments + blessings, now: Date.now() }); }
      if (method === 'POST') {
        const post = clean(await request.json());
        post.slug = await freeSlug(env, post.slug);
        const made = await db.createPost(env, post);
        ctx.waitUntil(announce(env, url, [made]));
        return json({ post: made }, 201);
      }
    }
    if (what === 'posts' && /^\d+$/.test(id ?? '')) {
      const old = await db.adminPost(env, Number(id));
      if (!old) return fail('This post was deleted.', 404);
      if (method === 'GET') return json({ post: old });
      if (method === 'DELETE') { await db.removePost(env, old.id); ctx.waitUntil(announce(env, url, [old])); return json({ ok: true }); }
      if (method === 'PUT') {
        const b = await request.json();
        const post = clean(b);
        if (b.version !== old.version) return fail('This post was changed in another tab. Reload to see the newest version.', 409);
        if (await db.slugTaken(env, post.slug, old.id)) {
          if (!b.auto_slug) return fail('Another post already uses this link. Change a word in it.', 409);
          post.slug = await freeSlug(env, post.slug, old.id);
        }
        const saved = await db.updatePost(env, old, post);
        if (saved) ctx.waitUntil(announce(env, url, [saved, old]));
        return saved ? json({ post: saved }) : fail('This post was changed in another tab. Reload to see the newest version.', 409);
      }
    }
    if (what === 'media') {
      if (method === 'POST') return upload(request, env);
      if (method === 'GET') { const l = await env.MEDIA.list({ cursor: url.searchParams.get('cursor') ?? undefined }); return json({ names: l.keys.map((k) => k.name), cursor: l.list_complete ? null : l.cursor }); }
    }
    if (what === 'settings') {
      if (method === 'PUT') await db.saveSettings(env, await settings(request));
      const s = await db.settings(env);
      return json({ settings: { adsense: s.adsense ?? '', google: s.google ?? '', comments: s.comments ?? 'on' }, site: env.SITE });
    }
    if (what === 'comments') {
      if (method === 'GET' && !id) return json({ comments: await db.allComments(env), blessings: await db.allBlessings(env), subs: await db.subCount(env), mail: mailReady(env) });
      if (/^\d+$/.test(id ?? '')) {
        if (method === 'DELETE') { await db.removeComment(env, Number(id)); return json({ ok: true }); }
        if (method === 'PUT') { const b = await request.json(); await db.setComment(env, Number(id), b.status === 'shown' ? 'shown' : 'waiting', text(b.reply, 2000, 'Your answer')); return json({ ok: true }); }
      }
    }
    if (what === 'blessings') {
      if (method === 'PUT' && id === 'all') { await db.allowBlessings(env, Number((await request.json()).last) || 0); return json({ ok: true }); }
      if (/^\d+$/.test(id ?? '')) {
        if (method === 'DELETE') { await db.removeBlessing(env, Number(id)); return json({ ok: true }); }
        if (method === 'PUT') { await db.setBlessing(env, Number(id), (await request.json()).status === 'shown' ? 'shown' : 'waiting'); return json({ ok: true }); }
      }
    }
    if (what === 'mail' && method === 'POST') {
      const post = await db.liveId(env, Number((await request.json()).id));
      if (!post) throw new Bad('Choose a post that’s live.');
      if (!mailReady(env)) throw new Bad('Email isn’t set up yet.');
      return json(await sendPost(env, await db.adminPost(env, post.id)));
    }
    if (what === 'backup' && method === 'GET') return json({ made: new Date().toISOString(), site: env.SITE, posts: await db.everything(env), comments: await db.allComments(env), blessings: await db.allBlessings(env) });
    return fail('Not found.', 404);
  } catch (e) {
    if (e instanceof Bad) return fail(e.message);
    if (e instanceof SyntaxError) return fail('That couldn’t be read.');
    console.error(e);
    return fail('Something went wrong on the server. Your text is still in this window. Try saving again.', 500);
  }
}
