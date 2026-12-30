// Posts and settings live in Cloudflare D1. The tables are made on first use, so there is no setup step.
const tables = [
  `CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '',
    seo_title TEXT NOT NULL DEFAULT '', focus TEXT NOT NULL DEFAULT '', lang TEXT NOT NULL DEFAULT 'en', topic TEXT NOT NULL DEFAULT '', topic_slug TEXT NOT NULL DEFAULT '',
    cover TEXT NOT NULL DEFAULT '', cover_alt TEXT NOT NULL DEFAULT '', cover_w INTEGER NOT NULL DEFAULT 0, cover_h INTEGER NOT NULL DEFAULT 0, share_image TEXT NOT NULL DEFAULT '',
    doc TEXT NOT NULL DEFAULT '', html TEXT NOT NULL DEFAULT '', toc TEXT NOT NULL DEFAULT '[]', text TEXT NOT NULL DEFAULT '', words INTEGER NOT NULL DEFAULT 0, minutes INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'draft', publish_at INTEGER, revised_at INTEGER, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, version INTEGER NOT NULL DEFAULT 1)`,
  'CREATE INDEX IF NOT EXISTS posts_live ON posts (status, publish_at DESC)',
  'CREATE INDEX IF NOT EXISTS posts_topic ON posts (topic_slug, status, publish_at DESC)',
  'CREATE TABLE IF NOT EXISTS old_slugs (slug TEXT PRIMARY KEY, post_id INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS views (post_id INTEGER NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (post_id, day))',
  'CREATE TABLE IF NOT EXISTS helpful (post_id INTEGER PRIMARY KEY, yes INTEGER NOT NULL DEFAULT 0, no INTEGER NOT NULL DEFAULT 0)',
  "CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, post_id INTEGER NOT NULL, name TEXT NOT NULL, text TEXT NOT NULL, reply TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'waiting', created_at INTEGER NOT NULL)",
  'CREATE INDEX IF NOT EXISTS comments_post ON comments (post_id, status, created_at)',
  "CREATE TABLE IF NOT EXISTS subs (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, token TEXT NOT NULL UNIQUE, status TEXT NOT NULL DEFAULT 'waiting', asked_at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS blessings (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, text TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'waiting', created_at INTEGER NOT NULL)",
  'CREATE TABLE IF NOT EXISTS sends (post_id INTEGER NOT NULL, sub_id INTEGER NOT NULL, PRIMARY KEY (post_id, sub_id))',
];
// Columns that came later. A database made before them gets them the first time they are needed.
const added = ["ALTER TABLE posts ADD COLUMN series TEXT NOT NULL DEFAULT ''", 'ALTER TABLE posts ADD COLUMN part INTEGER NOT NULL DEFAULT 0'];

async function ready(env, work) {
  try { return await work(); } catch (e) {
    if (!/no such (table|column)|has no column named/i.test(String(e?.message ?? e))) throw e;
    await env.DB.batch(tables.map((t) => env.DB.prepare(t)));
    for (const sql of added) { try { await env.DB.prepare(sql).run(); } catch (x) { if (!/duplicate column/i.test(String(x?.message ?? x))) throw x; } }
    return work();
  }
}
const all = (env, sql, ...args) => ready(env, async () => (await env.DB.prepare(sql).bind(...args).all()).results);
const one = (env, sql, ...args) => ready(env, () => env.DB.prepare(sql).bind(...args).first());
const run = (env, sql, ...args) => ready(env, () => env.DB.prepare(sql).bind(...args).run());

const card = 'id, slug, title, description, lang, topic, topic_slug, cover, cover_alt, cover_w, cover_h, minutes, publish_at, revised_at';
const live = "status = 'published' AND publish_at <= ?";
const now = () => Date.now();
const like = (s) => `%${s.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

export const PER_PAGE = 12;

export async function listPosts(env, { page = 1, topic = '', q = '', limit = PER_PAGE } = {}) {
  let where = live;
  const args = [now()];
  if (topic) { where += ' AND topic_slug = ?'; args.push(topic); }
  if (q) { where += " AND (title LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' OR topic LIKE ? ESCAPE '\\' OR text LIKE ? ESCAPE '\\')"; args.push(...Array(4).fill(like(q))); }
  const posts = await all(env, `SELECT ${card} FROM posts WHERE ${where} ORDER BY publish_at DESC, id DESC LIMIT ? OFFSET ?`, ...args, limit + 1, (page - 1) * limit);
  return { posts: posts.slice(0, limit), more: posts.length > limit };
}
export const topics = (env) => all(env, `SELECT topic, topic_slug, COUNT(*) AS n, MAX(COALESCE(revised_at, publish_at)) AS last FROM posts WHERE ${live} AND topic_slug != '' GROUP BY topic_slug ORDER BY n DESC, topic`, now());
export const livePost = (env, slug) => one(env, `SELECT * FROM posts WHERE slug = ? AND ${live}`, slug, now());
export const anyPost = (env, slug) => one(env, 'SELECT * FROM posts WHERE slug = ?', slug);
export const movedTo = async (env, slug) => (await one(env, `SELECT p.slug FROM old_slugs o JOIN posts p ON p.id = o.post_id WHERE o.slug = ? AND p.${live.replace('publish_at', 'p.publish_at')}`, slug, now()))?.slug;
export const related = (env, post) => all(env, `SELECT ${card} FROM posts WHERE ${live} AND id != ? ORDER BY (topic_slug = ? AND topic_slug != '') DESC, (lang = ?) DESC, publish_at DESC LIMIT 3`, now(), post.id, post.topic_slug, post.lang);
export const forSitemap = (env) => all(env, `SELECT slug, lang, cover, publish_at, revised_at FROM posts WHERE ${live} ORDER BY publish_at DESC LIMIT 5000`, now());
export const forFeed = (env) => all(env, `SELECT slug, title, description, topic, publish_at FROM posts WHERE ${live} ORDER BY publish_at DESC LIMIT 20`, now());

export async function settings(env) {
  return Object.fromEntries((await all(env, 'SELECT key, value FROM settings')).map((r) => [r.key, r.value]));
}
export async function saveSettings(env, values) {
  await settings(env);
  await env.DB.batch(Object.entries(values).map(([k, v]) => env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value').bind(k, v)));
}

// Admin side
const dayOf = (ms) => new Date(ms + 330 * 60e3).toISOString().slice(0, 10); // the day in India
export const adminList = (env) => all(env, `SELECT id, slug, title, description, lang, topic, cover, words, minutes, status, publish_at, revised_at, updated_at, series, part,
  (SELECT COALESCE(SUM(n), 0) FROM views WHERE post_id = posts.id) AS views, (SELECT COALESCE(SUM(n), 0) FROM views WHERE post_id = posts.id AND day > ?) AS week,
  COALESCE((SELECT yes FROM helpful WHERE post_id = posts.id), 0) AS yes, COALESCE((SELECT no FROM helpful WHERE post_id = posts.id), 0) AS no
  FROM posts ORDER BY updated_at DESC`, dayOf(now() - 7 * 864e5));
export const adminPost = (env, id) => one(env, 'SELECT * FROM posts WHERE id = ?', id);
export const everything = (env) => all(env, 'SELECT * FROM posts ORDER BY id');

const fields = ['slug', 'title', 'description', 'seo_title', 'focus', 'lang', 'topic', 'topic_slug', 'cover', 'cover_alt', 'cover_w', 'cover_h', 'share_image', 'doc', 'html', 'toc', 'text', 'words', 'minutes', 'status', 'publish_at', 'series', 'part'];

export async function slugTaken(env, slug, id = 0) { return Boolean(await one(env, 'SELECT id FROM posts WHERE slug = ? AND id != ?', slug, id)); }

export async function createPost(env, post) {
  const t = now();
  const r = await run(env, `INSERT INTO posts (${fields.join(', ')}, created_at, updated_at) VALUES (${fields.map(() => '?').join(', ')}, ?, ?)`, ...fields.map((f) => post[f]), t, t);
  return adminPost(env, r.meta.last_row_id);
}
export async function updatePost(env, old, post) {
  const t = now();
  const wasLive = old.status === 'published' && old.publish_at <= t;
  // "Updated on" changes only when a post that people can already read gets new words.
  const revised = wasLive && post.status === 'published' && (old.html !== post.html || old.title !== post.title) && t - old.publish_at > 864e5 ? t : old.revised_at;
  const r = await run(env, `UPDATE posts SET ${fields.map((f) => `${f} = ?`).join(', ')}, revised_at = ?, updated_at = ?, version = version + 1 WHERE id = ? AND version = ?`, ...fields.map((f) => post[f]), revised, t, old.id, old.version);
  if (!r.meta.changes) return null;
  const extra = [env.DB.prepare('DELETE FROM old_slugs WHERE slug = ?').bind(post.slug)];
  if (wasLive && old.slug !== post.slug) extra.push(env.DB.prepare('INSERT OR REPLACE INTO old_slugs (slug, post_id) VALUES (?, ?)').bind(old.slug, old.id));
  await env.DB.batch(extra);
  return adminPost(env, old.id);
}
export async function removePost(env, id) {
  await one(env, 'SELECT 1 FROM sends, comments, helpful, views LIMIT 1'); // makes sure the tables are there
  await env.DB.batch([env.DB.prepare('DELETE FROM posts WHERE id = ?').bind(id), ...['old_slugs', 'views', 'helpful', 'comments', 'sends'].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE post_id = ?`).bind(id))]);
}

// Readers: views, "Was this helpful?", comments and email
export const liveId = (env, id) => one(env, `SELECT id, slug, title FROM posts WHERE id = ? AND ${live}`, id, now());
export const seriesOf = (env, name) => (name ? all(env, `SELECT id, slug, title, part FROM posts WHERE series = ? AND ${live} ORDER BY part, publish_at LIMIT 50`, name, now()) : []);
export const addView = (env, id) => run(env, 'INSERT INTO views (post_id, day, n) VALUES (?, ?, 1) ON CONFLICT (post_id, day) DO UPDATE SET n = n + 1', id, dayOf(now()));
export const addVote = (env, id, yes) => run(env, `INSERT INTO helpful (post_id, yes, no) VALUES (?, ?, ?) ON CONFLICT (post_id) DO UPDATE SET ${yes ? 'yes = yes' : 'no = no'} + 1`, id, yes ? 1 : 0, yes ? 0 : 1);

export const shownComments = (env, id) => all(env, "SELECT id, name, text, reply, created_at FROM comments WHERE post_id = ? AND status = 'shown' ORDER BY created_at LIMIT 200", id);
export const waitingComments = async (env) => (await one(env, "SELECT COUNT(*) AS n FROM comments WHERE status = 'waiting'")).n;
export const addComment = (env, id, name, text) => run(env, 'INSERT INTO comments (post_id, name, text, created_at) VALUES (?, ?, ?, ?)', id, name, text, now());
export const allComments = (env) => all(env, "SELECT c.*, p.title, p.slug FROM comments c JOIN posts p ON p.id = c.post_id ORDER BY (c.status = 'waiting') DESC, c.created_at DESC LIMIT 300");
export const setComment = (env, id, status, reply) => run(env, 'UPDATE comments SET status = ?, reply = ? WHERE id = ?', status, reply, id);
export const removeComment = (env, id) => run(env, 'DELETE FROM comments WHERE id = ?', id);

// Blessings on the wedding page
export const shownBlessings = (env) => all(env, "SELECT id, name, text FROM blessings WHERE status = 'shown' ORDER BY created_at DESC, id DESC LIMIT 500");
export const allBlessings = (env) => all(env, "SELECT * FROM blessings ORDER BY (status = 'waiting') DESC, created_at DESC, id DESC LIMIT 1000");
export const waitingBlessings = async (env) => (await one(env, "SELECT COUNT(*) AS n FROM blessings WHERE status = 'waiting'")).n;
export const addBlessing = (env, name, text) => run(env, 'INSERT INTO blessings (name, text, created_at) VALUES (?, ?, ?)', name, text, now());
export const setBlessing = (env, id, status) => run(env, 'UPDATE blessings SET status = ? WHERE id = ?', status, id);
export const allowBlessings = (env, last) => run(env, "UPDATE blessings SET status = 'shown' WHERE status = 'waiting' AND id <= ?", last);
export const removeBlessing = (env, id) => run(env, 'DELETE FROM blessings WHERE id = ?', id);

export const subBy = (env, column, value) => one(env, `SELECT * FROM subs WHERE ${column === 'token' ? 'token' : 'email'} = ?`, value);
export async function askSub(env, email, token) {
  await run(env, "DELETE FROM subs WHERE status = 'waiting' AND asked_at < ?", now() - 7 * 864e5);
  await run(env, 'INSERT INTO subs (email, token, asked_at) VALUES (?, ?, ?) ON CONFLICT (email) DO UPDATE SET asked_at = excluded.asked_at', email, token, now());
}
export const askedToday = async (env) => (await one(env, 'SELECT COUNT(*) AS n FROM subs WHERE asked_at > ?', now() - 864e5)).n;
export const confirmSub = (env, token) => run(env, "UPDATE subs SET status = 'on' WHERE token = ?", token);
export const removeSub = async (env, token) => {
  const s = await subBy(env, 'token', token);
  if (s) { await run(env, 'DELETE FROM sends WHERE sub_id = ?', s.id); await run(env, 'DELETE FROM subs WHERE id = ?', s.id); }
};
export const subCount = async (env) => (await one(env, "SELECT COUNT(*) AS n FROM subs WHERE status = 'on'")).n;
export const toSend = (env, id, limit) => all(env, "SELECT id, email, token FROM subs WHERE status = 'on' AND id NOT IN (SELECT sub_id FROM sends WHERE post_id = ?) ORDER BY id LIMIT ?", id, limit);
export const sent = (env, id, subs) => env.DB.batch(subs.map((s) => env.DB.prepare('INSERT OR IGNORE INTO sends (post_id, sub_id) VALUES (?, ?)').bind(id, s.id)));
