// New posts by email, sent through Resend. Until RESEND_API_KEY is added as a secret, no page offers it.
import * as db from './db.js';
import { esc, h, raw } from './html.js';
import { person } from '../src/content.js';

export const mailReady = (env) => Boolean(env.RESEND_API_KEY && env.MAIL_FROM);
const PER_PRESS = 80; // the free plan sends 100 a day; the rest is left for confirmations

async function send(env, list, key) {
  const r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json', 'idempotency-key': key }, body: JSON.stringify(list) });
  if (!r.ok) console.error('Resend', r.status, (await r.text()).slice(0, 300));
  return r;
}
const button = (to, label) => `<p style="margin:28px 0"><a href="${esc(to)}" style="display:inline-block;padding:14px 24px;color:#15131c;background:#ff6b47;border:3px solid #15131c;border-radius:10px;font-weight:bold;text-decoration:none">${esc(label)}</a></p>`;
const letter = (inside) => `<div style="max-width:560px;margin:0 auto;padding:28px 22px;font:17px/1.6 Arial,sans-serif;color:#15131c">${inside}</div>`;

export async function askConfirm(env, email) {
  const old = await db.subBy(env, 'email', email);
  // Someone who is already on the list, or was asked a moment ago, gets the same answer on the page but no second email.
  if (old?.status === 'on' || (old && Date.now() - old.asked_at < 6e5)) return true;
  if (await db.askedToday(env) >= 15) return false;
  await db.askSub(env, email, crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', ''));
  const { token, asked_at } = await db.subBy(env, 'email', email);
  const to = `${env.SITE}/blog/mail/confirm?t=${token}`;
  const r = await send(env, [{
    from: env.MAIL_FROM, to: [email], reply_to: person.email, subject: 'Do you want my new posts by email?',
    html: letter(`<p>Hi,</p><p>Someone typed this address on munnakumar.in to get new blog posts by email. If it was you, press the button.</p>${button(to, 'Yes, send me new posts')}<p>If it wasn’t you, do nothing. You won’t get another email.</p><p>Munna Kumar</p>`),
    text: `Someone typed this address on munnakumar.in to get new blog posts by email.\n\nIf it was you, open this link: ${to}\n\nIf it wasn’t you, do nothing. You won’t get another email.\n\nMunna Kumar`,
  }], `ask-${token.slice(0, 20)}-${asked_at}`);
  return r.ok;
}

export async function sendPost(env, p) {
  const subs = await db.toSend(env, p.id, PER_PRESS);
  if (!subs.length) return { sent: 0, left: 0 };
  const link = `${env.SITE}/blog/${p.slug}`;
  const r = await send(env, subs.map((s) => {
    const stop = `${env.SITE}/blog/mail/stop?t=${s.token}`;
    return {
      from: env.MAIL_FROM, to: [s.email], reply_to: person.email, subject: p.title,
      headers: { 'List-Unsubscribe': `<${stop}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      html: letter(`<h1 style="margin:0 0 14px;font-size:26px;line-height:1.25">${esc(p.title)}</h1><p>${esc(p.description)}</p>${button(link, 'Read the post')}<p>Munna Kumar</p><p style="margin-top:32px;font-size:14px;color:#4b4857">You get this because you subscribed on munnakumar.in. <a href="${esc(stop)}" style="color:#1d47d8">Stop these emails</a></p>`),
      text: `${p.title}\n\n${p.description}\n\nRead it: ${link}\n\nStop these emails: ${stop}`,
    };
  }), `post-${p.id}-${subs[0].id}-${subs.at(-1).id}`);
  if (!r.ok) return { sent: 0, left: subs.length, problem: r.status === 429 ? 'Today’s email limit is used up. Press it again tomorrow.' : r.status === 401 || r.status === 403 ? 'Resend said no. Check the key, and that munnakumar.in is verified there.' : 'Resend couldn’t send it. Try again in a few minutes.' };
  await db.sent(env, p.id, subs);
  return { sent: subs.length, left: (await db.toSend(env, p.id, 5000)).length };
}

// Links in emails open a page with a button. Mail programs open links by themselves, so opening alone changes nothing.
const words = {
  confirm: ['Get my new posts', 'Press the button to get one short email when I publish something.', 'Yes, send me new posts', 'You’re on the list', 'I’ll write to you when the next post is out.'],
  stop: ['Stop the emails', 'Press the button and I’ll delete your address. You won’t get any more emails.', 'Stop the emails', 'Done', 'Your address is deleted. You won’t get any more emails from me.'],
};
const box = (title, lead, more) => ({ title: `${title} | Munna Kumar`, description: '', path: '/blog/mail', noindex: true, body: h`<div class="wrap info"><h1 class="title">${title}</h1><p class="lead">${lead}</p>${more}</div>` });
const back = raw('<p class="actions"><a class="button" href="/blog">Read the blog</a></p>');
const known = (t) => /^[0-9a-f]{64}$/.test(t);

export async function mailPage(env, what, t) {
  if (t === 'done') return box(words[what][3], words[what][4], back);
  if (!known(t) || !await db.subBy(env, 'token', t)) return box('This link is old', what === 'stop' ? 'This address isn’t on the list any more, so you won’t get any emails.' : 'It has already been used or it has run out. You can subscribe again under any post.', back);
  return box(words[what][0], words[what][1], h`<form method="post"><button class="button">${words[what][2]}</button></form>`);
}
export async function mailAction(request, env, url, path) {
  const what = path.split('/').pop();
  const t = url.searchParams.get('t') ?? '';
  if (!words[what] || !known(t)) return new Response('Not found', { status: 404 });
  if (what === 'stop') await db.removeSub(env, t); else await db.confirmSub(env, t);
  return new Response(null, { status: 303, headers: { location: `/blog/mail/${what}?t=done`, 'cache-control': 'no-store' } });
}
