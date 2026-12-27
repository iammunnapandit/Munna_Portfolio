// Sign-in with Google. Only the accounts in ADMIN_EMAIL get a session; the session is a signed cookie, so nothing is stored.
import { h } from './html.js';

const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => atob(s.replace(/-/g, '+').replace(/_/g, '/'));
const DAYS = 14;
const local = (url) => url.hostname === 'localhost' || url.hostname === '127.0.0.1';
// On your own computer "npm run dev" has no Google keys, so it uses a fixed one. This branch is not in the live build.
const secret = (env) => env.GOOGLE_CLIENT_SECRET || (import.meta.env.DEV ? 'only-on-this-computer' : '');

// One address, or several with commas between them.
const owners = (env) => env.ADMIN_EMAIL.toLowerCase().split(',').map((e) => e.trim()).filter(Boolean);

async function sign(env, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode(`session:${secret(env)}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}
function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const cookies = (request) => Object.fromEntries((request.headers.get('cookie') ?? '').split(/;\s*/).filter(Boolean).map((c) => [c.slice(0, c.indexOf('=')), c.slice(c.indexOf('=') + 1)]));
const cookie = (name, value, age) => `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
const go = (to, ...set) => { const headers = new Headers({ location: to, 'cache-control': 'no-store' }); set.forEach((c) => headers.append('set-cookie', c)); return new Response(null, { status: 302, headers }); };

async function session(env, email) {
  const body = b64(enc.encode(JSON.stringify({ email, until: Date.now() + DAYS * 864e5 })));
  return cookie('mk_session', `${body}.${await sign(env, body)}`, DAYS * 86400);
}
export async function admin(request, env) {
  const [body, mac] = (cookies(request).mk_session ?? '').split('.');
  if (!body || !mac || !secret(env) || !same(mac, await sign(env, body))) return null;
  try {
    const { email, until } = JSON.parse(unb64(body));
    return until > Date.now() && owners(env).includes(email) ? email : null;
  } catch { return null; }
}

export async function auth(request, env, url) {
  const back = `${url.origin}/auth/callback`;
  if (url.pathname === '/auth/login' && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    const state = b64(crypto.getRandomValues(new Uint8Array(24)));
    const to = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    to.search = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: back, response_type: 'code', scope: 'openid email', state, prompt: 'select_account' });
    return go(to.href, cookie('mk_state', state, 600));
  }
  if (url.pathname === '/auth/callback') {
    const state = cookies(request).mk_state;
    const clear = cookie('mk_state', '', 0);
    if (!state || !same(state, url.searchParams.get('state') ?? '') || !url.searchParams.get('code')) return go('/admin?problem=again', clear);
    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({ code: url.searchParams.get('code'), client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: back, grant_type: 'authorization_code' }),
    });
    if (!r.ok) return go('/admin?problem=again', clear);
    // The token comes straight from Google over HTTPS, so its contents can be trusted as they are.
    const who = JSON.parse(unb64((await r.json()).id_token.split('.')[1]));
    const ok = who.aud === env.GOOGLE_CLIENT_ID && who.email_verified && owners(env).includes(who.email?.toLowerCase());
    return ok ? go('/admin', clear, await session(env, who.email.toLowerCase())) : go('/admin?problem=account', clear);
  }
  if (url.pathname === '/auth/logout' && request.method === 'POST') return go('/', cookie('mk_session', '', 0));
  if (import.meta.env.DEV && url.pathname === '/auth/dev' && request.method === 'POST' && local(url)) return go('/admin', await session(env, owners(env)[0]));
  return go('/admin');
}

export function signIn(env, url) {
  const problem = { account: 'That Google account can’t open this page. Use the one that owns the blog.', again: 'The sign-in didn’t finish. Try once more.' }[url.searchParams.get('problem')];
  const set = env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET;
  return h`<section class="signin wrap">
    <h1>Blog desk</h1>
    ${problem && h`<p class="problem" role="alert">${problem}</p>`}
    ${set ? h`<p>Sign in to write and publish.</p><a class="button" href="/auth/login">Sign in with Google</a>` : import.meta.env.DEV && local(url)
      ? h`<p>This is your own computer, so no Google sign-in is needed.</p><form method="post" action="/auth/dev"><button class="button">Open the desk</button></form>`
      : h`<p>Google sign-in isn’t set up yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to this Worker in Cloudflare, under Settings, Variables and secrets.</p>`}
  </section>`;
}
