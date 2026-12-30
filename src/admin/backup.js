// One zip with everything: posts.json holds every detail, posts/ has readable copies, media/ has the pictures.
import { strToU8, zip } from 'fflate';
import { call } from './api.js';

export async function backup(progress) {
  const data = await call('backup');
  const files = { 'posts.json': strToU8(JSON.stringify(data, null, 1)) };
  for (const p of data.posts) files[`posts/${p.slug}.html`] = strToU8(`<!doctype html><html lang="${p.lang}"><meta charset="utf-8"><title>${p.title.replace(/</g, '&lt;')}</title><h1>${p.title.replace(/</g, '&lt;')}</h1>${p.html.replaceAll('src="/media/', 'src="../media/')}</html>`);
  if (data.blessings?.length) files['wedding-blessings.txt'] = strToU8(data.blessings.map((b) => `${b.text}\n${b.name}, ${new Date(b.created_at).toLocaleDateString('en-IN')}`).join('\n\n'));
  const names = [];
  let cursor = '';
  do { const page = await call(`media${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`); names.push(...page.names); cursor = page.cursor; } while (cursor);
  for (const [i, name] of names.entries()) {
    progress(i + 1, names.length);
    const r = await fetch(`/media/${name}`);
    if (!r.ok) throw new Error('One picture couldn’t be downloaded. Try the backup again.');
    files[`media/${name}`] = [new Uint8Array(await r.arrayBuffer()), { level: 0 }];
  }
  const out = await new Promise((done, no) => zip(files, (e, d) => (e ? no(e) : done(d))));
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([out], { type: 'application/zip' })), download: `blog-backup-${new Date().toISOString().slice(0, 10)}.zip` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
}
