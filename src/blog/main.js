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
