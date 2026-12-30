// Opens a draft that was written somewhere else. It is one HTML file with the words, the pictures and the Google details in it:
// <html lang>, <h1>, <img id="cover">, <article>, and <meta name="description | google-title | phrase | topic | slug | series | part">.
import { createDocument, getSchema } from '@tiptap/core';
import { call, Problem, sendPicture } from './api.js';
import { bodyOf, empty } from './body.js';
import { extensions, tidyPaste } from './Editor.jsx';
import { slugify, typedSlug } from './slug.js';

const upload = async (src) => sendPicture(await (await fetch(src)).blob());

export async function bring(file, onStep = () => {}) {
  const page = new DOMParser().parseFromString(await file.text(), 'text/html');
  const meta = (name) => page.querySelector(`meta[name="${name}"]`)?.content.trim() ?? '';
  const title = page.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim() ?? '';
  const article = page.querySelector('article');
  if (!title || !article?.textContent.trim()) throw new Problem('That isn’t a draft file. It needs a heading and an article in it.');
  const pictures = [...article.querySelectorAll('img')];
  const cover = page.querySelector('img#cover');
  const all = pictures.length + (cover ? 1 : 0);
  if ([cover, ...pictures].some((i) => i && !i.getAttribute('src')?.startsWith('data:image/'))) throw new Problem('A picture in this file isn’t inside the file itself, so it can’t be brought in.');
  let n = 0;
  const step = () => onStep(`Adding picture ${++n} of ${all}…`);
  const f = { ...empty, title, description: meta('description'), seo_title: meta('google-title'), focus: meta('phrase'), topic: meta('topic'), lang: page.documentElement.lang === 'hi' ? 'hi' : 'en' };
  f.series = meta('series').slice(0, 60); f.part = Number(meta('part')) || 0;
  f.slug = typedSlug(meta('slug')).replace(/-+$/, '') || slugify(title);
  if (cover) { step(); const p = await upload(cover.src); Object.assign(f, { cover: p.src, cover_w: p.width, cover_h: p.height, cover_alt: cover.alt }); }
  for (const img of pictures) {
    step();
    const p = await upload(img.src);
    const figure = img.closest('figure');
    img.setAttribute('caption', figure?.querySelector('figcaption')?.textContent.trim() ?? '');
    for (const [k, v] of Object.entries(p)) img.setAttribute(k, v);
    (figure ?? img).replaceWith(img);
  }
  onStep('Saving the draft…');
  f.doc = createDocument(tidyPaste(article.innerHTML), getSchema(extensions())).toJSON();
  return (await call('posts', { method: 'POST', body: bodyOf(f) })).post;
}
