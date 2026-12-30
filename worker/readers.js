// What readers can send: a view, a Yes or No, a comment, an email address, a blessing on the wedding page. No sign-in, so everything is checked and limited here.
import * as db from './db.js';
import { admin } from './auth.js';
import { askConfirm, mailReady } from './mail.js';

const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
const fail = (error, status = 400) => json({ error }, status);
const tidy = (v, max) => (typeof v === 'string' ? [...v.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e]/g, '').trim()].slice(0, max).join('') : ''); // Hindi and emoji need the two joiners that stay

export async function open(request, env, url, what) {
  if (what === 'blessings' && request.method === 'GET') return json({ blessings: await db.shownBlessings(env) });
  if (request.method !== 'POST') return fail('Not found.', 404);
  if (request.headers.get('origin') !== url.origin || !request.headers.get('content-type')?.startsWith('application/json')) return fail('This didn’t come from the blog.', 403);
  // The address is used for counting in this minute only and is never stored.
  const { success = true } = await env.LIMIT?.limit({ key: `${what === 'view' ? 'view' : 'say'}:${request.headers.get('cf-connecting-ip') ?? ''}` }) ?? {};
  if (!success) return fail('That was a lot at once. Wait a minute and try again.', 429);
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 12000)); } catch { return fail('That couldn’t be read.'); }
  if (!b || typeof b !== 'object') return fail('That couldn’t be read.');

  if (what === 'join') {
    if (!mailReady(env)) return fail('Email isn’t open yet.', 404);
    if (b.website) return json({ message: 'Check your inbox.' });
    const email = tidy(b.email, 200).toLowerCase();
    if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;.]{2,}$/.test(email)) return fail('That email doesn’t look right. Check it once.');
    return await askConfirm(env, email) ? json({ message: 'Almost done. Open the email I just sent and press the button in it.' }) : fail('That didn’t work today. Please try again tomorrow.', 503);
  }

  if (what === 'bless') {
    if (b.website) return json({ ok: true });
    const name = tidy(b.name, 50).replace(/\s+/g, ' ');
    const text = tidy(b.text, 300).replace(/\n{2,}/g, '\n');
    if (!name || text.length < 2) return json({ error: 'empty' }, 400);
    if (/https?:|www\./i.test(name + text)) return json({ error: 'link' }, 400);
    if (await db.waitingBlessings(env) >= 500) return json({ error: 'full' }, 503);
    await db.addBlessing(env, name, text);
    return json({ ok: true });
  }

  const post = await db.liveId(env, Number(b.id) || 0);
  if (!post) return fail('This post isn’t here any more.', 404);
  if (what === 'view') {
    if (await admin(request, env)) return json({ ok: true, own: true }); // your own visits aren't counted
    await db.addView(env, post.id);
    return json({ ok: true });
  }
  if (what === 'helpful') { await db.addVote(env, post.id, b.yes === true); return json({ ok: true }); }
  if (what === 'comment') {
    const done = { message: 'Thank you. It will show here after I’ve read it.' };
    if (b.website) return json(done);
    if ((await db.settings(env)).comments === 'off') return fail('Comments are closed.', 403);
    const name = tidy(b.name, 60).replace(/\s+/g, ' ');
    const text = tidy(b.text, 2000).replace(/\n{3,}/g, '\n\n');
    if (!name || text.length < 3) return fail('Write your name and a comment.');
    if ((text.match(/https?:|www\./gi) ?? []).length > 2) return fail('That has too many links. Two are fine.');
    if (await db.waitingComments(env) >= 200) return fail('Too many comments are waiting. Please email me instead.', 503);
    await db.addComment(env, post.id, name, text);
    return json(done);
  }
  return fail('Not found.', 404);
}
