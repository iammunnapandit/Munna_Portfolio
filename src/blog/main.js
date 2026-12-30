// Everything a reader's page needs. Kept small on purpose: the page works without it too.
const root = document.documentElement;
const $ = (s, from = document) => from.querySelector(s);
const $$ = (s, from = document) => [...from.querySelectorAll(s)];

$('[data-theme-button]')?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private window */ }
});

const menu = $('.menu');
const nav = $('#links');
const setMenu = (on) => { menu.setAttribute('aria-expanded', on); nav.classList.toggle('open', on); };
menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

// On the list itself the search button goes straight to the box.
const box = $('#search');
if (box) {
  $('[data-search]').addEventListener('click', (e) => { e.preventDefault(); box.focus(); });
  if (location.hash === '#search') box.focus();
}

async function copy(button, text, label) {
  const before = label.textContent;
  try { await navigator.clipboard.writeText(text); label.textContent = button.dataset.done; } catch { return; }
  setTimeout(() => { label.textContent = before; }, 2000);
}
document.addEventListener('click', (e) => {
  const code = e.target.closest('[data-copy-code]');
  if (code) return copy(code, $('pre', code.closest('.code')).textContent, code);
  const link = e.target.closest('[data-copy]');
  if (link) return copy(link, link.dataset.copy, $('span', link));
  // YouTube loads only after someone presses play.
  const play = e.target.closest('[data-video]');
  if (play) {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${play.dataset.video}?autoplay=1&rel=0`;
    f.title = play.getAttribute('aria-label');
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    play.replaceWith(f);
    f.focus();
  }
});

const post = $('[data-post]');
if (post) {
  root.classList.add('reading');
  const line = $('.progress');
  const text = $('.prose');
  const list = $('.contents details');
  if (list && matchMedia('(min-width: 1081px)').matches) list.open = true;
  const links = new Map($$('.contents a').map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const heads = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  let last;
  const spy = () => {
    const r = text.getBoundingClientRect();
    line.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * 0.4 - r.top) / Math.max(1, r.height - innerHeight * 0.5))).toFixed(4));
    const now = heads.filter((x) => x.getBoundingClientRect().top < innerHeight * 0.3).pop();
    if (now === last) return;
    links.get(last?.id)?.removeAttribute('aria-current');
    links.get(now?.id)?.setAttribute('aria-current', 'true');
    last = now;
  };
  spy();
  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', spy);
}

// Readers' answers: views, "Was this helpful?", comments, email. Without scripts these boxes simply don't work or don't show.
async function tell(what, body) {
  try {
    const r = await fetch(`/api/open/${what}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json();
    return { ok: r.ok, text: d.message ?? d.error ?? '' };
  } catch { return { ok: false, text: 'No internet right now. Try again in a moment.' }; }
}
const mark = (store, key, value) => { try { if (value) window[store].setItem(key, value); return window[store].getItem(key); } catch { return null; } };
const id = Number(post?.dataset.post);
if (id) {
  // A view counts after five seconds on the screen, once for each visit.
  if (!mark('sessionStorage', `seen-${id}`)) {
    let left = 5;
    const wait = setInterval(() => { if (!document.hidden && !--left) { clearInterval(wait); mark('sessionStorage', `seen-${id}`, '1'); tell('view', { id }); } }, 1000);
  }
  const ask = $('[data-helpful]');
  if (ask && !mark('localStorage', `helpful-${id}`)) {
    ask.hidden = false;
    ask.addEventListener('click', async (e) => {
      if (!e.target.value) return;
      const yes = e.target.value === 'yes';
      const say = $('[role=status]', ask);
      const buttons = $$('button', ask);
      buttons.forEach((x) => { x.disabled = true; });
      const r = await tell('helpful', { id, yes });
      if (r.ok) { mark('localStorage', `helpful-${id}`, '1'); $('div', ask).remove(); say.textContent = yes ? say.dataset.thanks : say.dataset.sorry; } else { buttons.forEach((x) => { x.disabled = false; }); say.textContent = r.text; }
    });
  }
}
for (const [box, what] of [['[data-comment]', 'comment'], ['[data-join]', 'join']]) {
  $(box)?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const button = $('button', form);
    const say = $('[role=status]', form);
    button.disabled = true;
    say.textContent = '…';
    const r = await tell(what, { id, ...Object.fromEntries(new FormData(form)) });
    say.textContent = r.text;
    button.disabled = false;
    if (r.ok) form.reset();
  });
}
if ($('[data-odata]')) import('../tools/odata.js');
