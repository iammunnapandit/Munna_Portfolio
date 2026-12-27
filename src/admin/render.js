// Turns what is in the editor into the finished HTML of a post. It runs here, in the writer's browser,
// so that the server only has to hand the page out.
import { known, label, lowlight } from './code.js';
import { slugify } from './slug.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const tree = (nodes) => nodes.map((n) => (n.type === 'text' ? esc(n.value) : `<span class="${esc((n.properties?.className ?? []).join(' '))}">${tree(n.children)}</span>`)).join('');
export const plain = (node) => (node.type === 'text' ? node.text : node.type === 'hardBreak' ? ' ' : (node.content ?? []).map(plain).join(''));
const safe = (href) => (/^(https?:|mailto:|tel:|\/|#)/i.test(href ?? '') ? href : '');
const ours = (href) => /^(\/|#)/.test(href) || /^https?:\/\/(www\.)?munnakumar\.in(\/|$)/i.test(href);

function words(node) {
  let out = esc(node.text);
  for (const m of [...(node.marks ?? [])].sort((a, b) => (a.type === 'link') - (b.type === 'link'))) {
    if (m.type === 'bold') out = `<strong>${out}</strong>`;
    if (m.type === 'italic') out = `<em>${out}</em>`;
    if (m.type === 'strike') out = `<s>${out}</s>`;
    if (m.type === 'highlight') out = `<mark>${out}</mark>`;
    if (m.type === 'code') out = `<code>${out}</code>`;
    if (m.type === 'link' && safe(m.attrs?.href)) out = `<a href="${esc(m.attrs.href)}"${ours(m.attrs.href) ? '' : ' target="_blank" rel="noopener"'}>${out}</a>`;
  }
  return out;
}

export function render(doc, { lang = 'en' } = {}) {
  const toc = [];
  const used = new Set();
  const pictures = [];
  const inside = (n) => (n.content ?? []).map(one).join('');
  // A list item with one line in it reads better without a paragraph around it.
  const item = (n) => { const c = n.content ?? []; return c[0]?.type === 'paragraph' && c.filter((x) => x.type === 'paragraph').length === 1 ? inside(c[0]) + c.slice(1).map(one).join('') : inside(n); };
  const cell = (n, tag) => { const { colspan, rowspan } = n.attrs ?? {}; const c = n.content ?? []; return `<${tag}${colspan > 1 ? ` colspan="${colspan}"` : ''}${rowspan > 1 ? ` rowspan="${rowspan}"` : ''}>${c.length === 1 && c[0].type === 'paragraph' ? inside(c[0]) : inside(n)}</${tag.slice(0, 2)}>`; };
  function one(n) {
    switch (n.type) {
      case 'text': return words(n);
      case 'hardBreak': return '<br>';
      case 'paragraph': return n.content?.length ? `<p>${inside(n)}</p>` : '';
      case 'heading': {
        const level = n.attrs?.level === 3 ? 3 : 2;
        const text = plain(n).trim();
        if (!text) return '';
        const base = slugify(text, 60) || 'part';
        let id = base;
        for (let i = 2; used.has(id); i++) id = `${base}-${i}`;
        used.add(id);
        toc.push({ id, text, level });
        return `<h${level} id="${id}">${inside(n)}</h${level}>`;
      }
      case 'bulletList': return `<ul>${inside(n)}</ul>`;
      case 'orderedList': return `<ol${n.attrs?.start > 1 ? ` start="${n.attrs.start}"` : ''}>${inside(n)}</ol>`;
      case 'listItem': return `<li>${item(n)}</li>`;
      case 'blockquote': return `<blockquote>${inside(n)}</blockquote>`;
      case 'horizontalRule': return '<hr>';
      case 'codeBlock': {
        const text = plain(n).replace(/\s+$/, '');
        if (!text) return '';
        const l = known(n.attrs?.language);
        const body = l === 'text' ? esc(text) : tree(lowlight.highlight(l, text).children);
        return `<div class="code"><div class="code-top"><span>${label(l)}</span><button type="button" data-copy-code data-done="${lang === 'hi' ? 'कॉपी हो गया' : 'Copied'}">${lang === 'hi' ? 'कॉपी करें' : 'Copy'}</button></div><pre tabindex="0"><code>${body}</code></pre></div>`;
      }
      case 'image': {
        const { src, alt, caption, width, height } = n.attrs ?? {};
        if (!/^\/media\//.test(src ?? '')) return '';
        pictures.push({ src, alt: alt ?? '' });
        const fit = Math.min(1, 720 / height); // tall pictures are shown at most 720 high, and the page keeps the right space before they load
        return `<figure><img src="${esc(src)}" alt="${esc(alt)}"${width && height ? ` width="${Math.round(width * fit)}" height="${Math.round(height * fit)}"` : ''} loading="lazy" decoding="async">${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`;
      }
      case 'video': {
        const id = String(n.attrs?.id ?? '');
        if (!/^[\w-]{11}$/.test(id)) return '';
        return `<div class="clip"><button type="button" data-video="${id}" aria-label="${lang === 'hi' ? 'वीडियो चलाएँ' : 'Play the video'}"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" width="480" height="360" alt="" loading="lazy"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></button></div>`;
      }
      case 'table': {
        // An empty corner cell means that the first column names the rows.
        const [top, ...rows] = n.content ?? [];
        const named = top?.content?.every((c) => c.type === 'tableHeader') && !plain(top.content[0]).trim();
        const line = (row) => (named ? `<tr>${cell(row.content[0], 'th scope="row"')}${row.content.slice(1).map(one).join('')}</tr>` : one(row));
        return `<div class="table"><table><tbody>${top ? one(top) : ''}${rows.map(line).join('')}</tbody></table></div>`;
      }
      case 'tableRow': return `<tr>${inside(n)}</tr>`;
      case 'tableHeader': return cell(n, 'th');
      case 'tableCell': return cell(n, 'td');
      default: return inside(n);
    }
  }
  const html = inside(doc);
  const blocks = [];
  const links = [];
  const walk = (n) => {
    if (n.type === 'text') n.marks?.forEach((m) => m.type === 'link' && links.push(m.attrs?.href ?? ''));
    if (['paragraph', 'heading', 'codeBlock'].includes(n.type)) blocks.push([n.type, plain(n)]);
    n.content?.forEach(walk);
  };
  walk(doc);
  const text = blocks.map(([, t]) => t).join('\n').trim();
  const count = (list) => list.map(([, t]) => t).join(' ').split(/\s+/).filter(Boolean).length;
  const reading = count(blocks.filter(([t]) => t !== 'codeBlock'));
  const lines = blocks.filter(([t]) => t === 'codeBlock').reduce((n, [, t]) => n + t.split('\n').length, 0);
  return {
    html, toc, text, words: reading, minutes: Math.max(1, Math.round(reading / 200 + lines / 25)), pictures,
    opening: blocks.filter(([t, x]) => t === 'paragraph' && x.trim()).slice(0, 2).map(([, t]) => t).join(' '), inward: links.filter(ours).length,
  };
}

// The number that is in every kind of YouTube link.
export const youtubeId = (s) => String(s ?? '').trim().match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/)?.[1] ?? '';
