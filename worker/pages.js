// The pages people read: the list, topics, search, a post, and the home page's three latest posts.
import { h, raw, esc } from './html.js';
import { day, iso, words } from './words.js';
import { person } from '../src/content.js';

export const author = (site) => ({ '@type': 'Person', '@id': `${site}/#munna`, name: 'Munna Kumar', url: `${site}/about`, jobTitle: 'Dynamics 365 Finance & Operations consultant', image: `${site}/images/munna-sticker.webp`, sameAs: [person.linkedin, person.github, person.youtube] });
const crumbs = (site, list) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + path })) });
const to = (p) => `/blog/${p.slug}`;
// Exam codes such as AI-901 stay in one piece at the end of a line.
const codes = (html) => raw(html.replace(/\b[A-Z]{2,3}-\d{3}\b(?![^<]*>)/g, '<span class="nb">$&</span>'));
// A wide table can be scrolled with the keyboard, and an empty corner isn’t read out as a heading.
const tables = (html) => html.replaceAll('<div class="table">', '<div class="table" tabindex="0" role="region" aria-label="Table">').replaceAll('<tr><th></th>', '<tr><td class="corner"></td>');
const line = (text) => codes(esc(text));
const colours = ['sun', 'mint', 'pink', 'sky', 'lilac'];
const colour = (s) => colours[[...String(s)].reduce((n, c) => n + c.codePointAt(0), 0) % colours.length];

// A post without a cover gets a page of ruled paper with its topic on it.
const picture = (p, eager) => (p.cover
  ? h`<img src="${p.cover}" width="${p.cover_w || 1200}" height="${p.cover_h || 675}" alt="" ${raw(eager ? 'fetchpriority="high"' : 'loading="lazy"')} />`
  : h`<span class="ruled ${colour(p.topic || p.title)}"><b>${p.topic || p.title}</b></span>`);

const row = (p, first) => h`<li class="row${first && ' first'}" lang="${p.lang}">
  <p class="row-date"><time datetime="${iso(p.publish_at)}">${day(p.publish_at, p.lang)}</time></p>
  <div class="row-text"><h2><a href="${to(p)}">${line(p.title)}</a></h2><p>${line(p.description)}</p>
  <p class="meta">${p.topic && h`<a class="tag ${colour(p.topic)}" href="/blog/topic/${p.topic_slug}">${p.topic}</a>`}<span>${words[p.lang].min(p.minutes)}</span></p></div>
  <a class="row-pic" href="${to(p)}" tabindex="-1" aria-hidden="true">${picture(p, first)}</a>
</li>`;

const card = (p) => h`<li class="leaf" lang="${p.lang}"><a href="${to(p)}"><span class="leaf-pic">${picture(p)}</span><span class="leaf-text"><b>${line(p.title)}</b><small>${day(p.publish_at, p.lang)}, ${words[p.lang].min(p.minutes)}</small></span></a></li>`;

// What each topic page says at the top. Other topics get a plain line.
const about = {
  xpp: 'X++ in Dynamics 365 Finance & Operations: batch jobs, SysOperation, queries, forms and the errors you meet on the way, with code you can use.',
  integrations: 'Getting data in and out of Dynamics 365 Finance & Operations: OData, custom services, data entities and web apps, with requests you can copy.',
  'microsoft-ai': 'Microsoft AI for people who build business apps: Foundry, Copilot Studio and agents, and where they fit next to Dynamics 365.',
  certifications: 'Microsoft exams in plain words: what each one asks, what has changed and how to prepare, from AI-901 to MB-500.',
};

export function listPage(site, { posts, more, page, topics, topic, q }) {
  const base = topic ? `/blog/topic/${topic.topic_slug}` : '/blog';
  const at = (n) => `${base}${n > 1 ? `?page=${n}` : ''}${q ? `${n > 1 ? '&' : '?'}q=${encodeURIComponent(q)}` : ''}`;
  const heading = q ? `Results for “${q}”` : topic ? topic.topic : 'From my notebook';
  const description = topic ? about[topic.topic_slug] ?? `Posts about ${topic.topic} by Munna Kumar, a Dynamics 365 Finance & Operations consultant: examples, code and fixes from his notebook.` : 'Munna Kumar writes about Dynamics 365 Finance & Operations, X++, integrations and building web apps.';
  const suffix = page > 1 ? `, page ${page}` : '';
  return {
    title: `${q ? heading : topic ? `${topic.topic} posts` : 'Blog'}${suffix} | Munna Kumar`,
    description, path: at(page), here: '/blog', ads: posts.length > 0, noindex: Boolean(q) || posts.length === 0 || topic?.n < 2, // a topic with one post only repeats that post
    extra: h`${page > 1 && h`<link rel="prev" href="${site + at(page - 1)}" />`}${more && h`<link rel="next" href="${site + at(page + 1)}" />`}`,
    data: q ? [] : [
      topic ? crumbs(site, [['Home', '/'], ['Blog', '/blog'], [topic.topic, base]]) : crumbs(site, [['Home', '/'], ['Blog', '/blog']]),
      { '@context': 'https://schema.org', '@type': topic ? 'CollectionPage' : 'Blog', name: topic ? topic.topic : 'Munna Kumar’s blog', url: site + base, author: author(site) },
    ],
    body: h`<div class="wrap list">
      <div class="list-head"><div><h1 class="title">${heading}</h1>${topic && page === 1 && h`<p class="lead">${line(description)}</p>`}</div>
        <form class="find" action="/blog" role="search"><label for="search">Search posts</label><div><input id="search" type="search" name="q" value="${q}" maxlength="80" /><button class="button small">Search</button></div></form></div>
      ${topics.length > 1 && h`<ul class="topics" aria-label="Topics"><li><a href="/blog"${!topic && !q && raw(' aria-current="page"')}>All posts</a></li>${topics.map((t) => h`<li><a href="/blog/topic/${t.topic_slug}"${topic?.topic_slug === t.topic_slug && raw(' aria-current="page"')}>${t.topic} <i>${t.n}</i></a></li>`)}</ul>`}
      ${posts.length ? h`<ol class="index">${posts.map((p, i) => row(p, i === 0 && page === 1 && !q))}</ol>`
        : h`<p class="empty">${q ? 'Nothing here matches that. Try a shorter word, or ' : 'The first post is on its way. Until then, '}<a href="${q ? '/blog' : '/'}">${q ? 'see all posts' : 'look at my work'}</a>.</p>`}
      ${(page > 1 || more) && h`<nav class="pages" aria-label="Pages">${page > 1 && h`<a class="button small paper-button" href="${at(page - 1)}">Newer posts</a>`}${more && h`<a class="button small paper-button" href="${at(page + 1)}">Older posts</a>`}</nav>`}
    </div>`,
  };
}

const icon = {
  linkedin: raw('<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9.500h3.500V20H4zM5.750 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9.500h3.300V11c.6-1 1.800-1.800 3.500-1.800 3 0 4.200 1.900 4.200 5V20h-3.500v-5.300c0-1.500-.5-2.500-1.800-2.500-1.400 0-2.200 1-2.200 2.600V20H10z"/></svg>'),
  whatsapp: raw('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 20l1.200-4A8.500 8.500 0 1 1 8.300 19z"/><path d="M9 9c0 3.300 2.700 6 6 6l1-1.700-2-1-1 .8a5 5 0 0 1-2.100-2.100l.8-1-1-2z" fill="currentColor" stroke-width="1"/></svg>'),
  link: raw('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/></svg>'),
};

// The box called "website" is hidden from people. Only programs fill it in.
const trap = h`<label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off" /></label>`;
const talkBox = (p, comments, t) => h`<section class="talk" id="comments"><h2>${comments.length ? t.comments : t.ask}</h2>
  ${comments.length > 0 && h`<ol>${comments.map((c) => h`<li><p class="talk-by"><b>${c.name}</b> <time datetime="${iso(c.created_at)}">${day(c.created_at, p.lang)}</time></p><p class="talk-text">${c.text}</p>${c.reply && h`<div class="talk-reply"><p class="talk-by"><b>Munna</b></p><p class="talk-text">${c.reply}</p></div>`}</li>`)}</ol>`}
  <details><summary class="button small sun">${t.write}</summary><form method="post" data-comment><p>${t.rule}</p>
    <label>${t.name}<input name="name" maxlength="60" autocomplete="name" required /></label><label>${t.comment}<textarea name="text" rows="5" maxlength="2000" required></textarea></label>${trap}
    <button class="button small">${t.send}</button><p role="status"></p></form></details></section>`;
const mailBox = (t) => h`<section class="join"><div><h2>${t.join}</h2><p>${t.joinHelp}</p></div><form method="post" data-join><label>${t.email}<input type="email" name="email" maxlength="200" autocomplete="email" required /></label>${trap}<button class="button small">${t.joinButton}</button><p role="status"></p></form></section>`;

export function postPage(site, p, related, { preview = false, series = [], comments = [], talk = false, mail = false } = {}) {
  const t = words[p.lang] ?? words.en;
  const address = site + to(p);
  const at = p.publish_at ?? p.updated_at;
  const toc = JSON.parse(p.toc || '[]');
  const image = p.share_image || p.cover || '/images/share.jpg';
  const contents = toc.length > 1 && h`<ol>${toc.map((x) => h`<li${x.level === 3 && raw(' class="sub"')}><a href="#${x.id}">${line(x.text)}</a></li>`)}</ol>`;
  return {
    title: `${p.seo_title || p.title} | Munna Kumar`, shareTitle: p.title, description: p.description, path: to(p), here: '/blog', lang: p.lang, type: 'article', image, ads: true, noindex: preview,
    extra: h`<meta property="article:published_time" content="${iso(at)}" />${p.revised_at && h`<meta property="article:modified_time" content="${iso(p.revised_at)}" />`}<meta name="author" content="Munna Kumar" />`,
    data: preview ? [] : [
      {
        '@context': 'https://schema.org', '@type': 'BlogPosting', mainEntityOfPage: address, headline: p.title, description: p.description, inLanguage: p.lang, wordCount: p.words,
        image: [...new Set([p.share_image, p.cover].filter(Boolean))].map((x) => site + x).concat(p.share_image || p.cover ? [] : [`${site}/images/share.jpg`]),
        datePublished: iso(at), dateModified: iso(p.revised_at ?? at), articleSection: p.topic || undefined, author: author(site), publisher: author(site),
      },
      crumbs(site, [['Home', '/'], ['Blog', '/blog'], ...(p.topic ? [[p.topic, `/blog/topic/${p.topic_slug}`]] : []), [p.title, to(p)]]),
    ],
    body: h`${preview && h`<p class="preview">${t.draft}</p>`}<article class="wrap post" data-post="${preview ? '' : p.id}">
      <header class="post-head">
        <ol class="crumbs" aria-label="Breadcrumb"><li><a href="/">${t.home}</a></li><li><a href="/blog">${t.blog}</a></li>${p.topic && h`<li><a href="/blog/topic/${p.topic_slug}">${p.topic}</a></li>`}</ol>
        <h1 class="title">${line(p.title)}</h1>
        <p class="lead">${line(p.description)}</p>
        <p class="by"><img src="/images/munna-face.webp" width="52" height="52" alt="" /><span><a href="/about" rel="author">Munna Kumar</a><small><time datetime="${iso(at)}">${day(at, p.lang)}</time>${p.revised_at && h`, ${t.updated} <time datetime="${iso(p.revised_at)}">${day(p.revised_at, p.lang)}</time>`}, ${t.min(p.minutes)}</small></span></p>
      </header>
      ${p.cover && h`<figure class="cover-pic"><i class="tape"></i><img src="${p.cover}" width="${p.cover_w || 1200}" height="${p.cover_h || 675}" alt="${p.cover_alt}" fetchpriority="high" /></figure>`}
      <div class="post-grid${!contents && ' plain'}">
        ${contents && h`<aside class="contents"><details><summary>${t.contents}</summary>${contents}</details></aside>`}
        <div class="post-main">${series.length > 1 && h`<nav class="series" aria-label="${t.series}"><p><b>${p.series}</b> <span>${t.part(series.findIndex((x) => x.id === p.id) + 1, series.length)}</span></p><ol>${series.map((x) => h`<li>${x.id === p.id ? h`<span aria-current="page">${line(x.title)}</span>` : h`<a href="${to(x)}">${line(x.title)}</a>`}</li>`)}</ol></nav>`}<div class="prose">${codes(tables(p.html))}</div>
        ${!preview && h`<div class="helpful" data-helpful hidden><p id="helpful-q">${t.helpful}</p><div role="group" aria-labelledby="helpful-q"><button class="button small mint" value="yes">${t.yes}</button><button class="button small paper-button" value="no">${t.no}</button></div><p role="status" data-thanks="${t.thanks}" data-sorry="${t.sorry}"></p></div>`}</div>
      </div>
      <footer class="post-foot">
        <div class="share"><h2>${t.share}</h2><div>
          <a class="button small sky" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(address)}">${icon.linkedin}LinkedIn</a>
          <a class="button small mint" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${p.title} ${address}`)}">${icon.whatsapp}WhatsApp</a>
          <button class="button small paper-button" data-copy="${address}" data-done="${t.copied}">${icon.link}<span aria-live="polite">${t.copy}</span></button></div></div>
        <div class="writer"><img src="/images/munna-face.webp" width="110" height="110" alt="" loading="lazy" /><div><p class="hand">${t.by}</p><h2>Munna Kumar</h2><p>${t.about}</p><a class="scribble" href="/about">${t.more}</a></div></div>
      </footer>
      ${talk && !preview && talkBox(p, comments, t)}
      ${mail && !preview && mailBox(t)}
      ${related.length > 0 && h`<section class="next"><h2 class="title small-title">${t.related}</h2><ul class="leaves">${related.map(card)}</ul></section>`}
    </article>`,
  };
}

// The three newest posts on the portfolio's first page. Nothing shows until there is a post.
export const latest = (posts) => (posts.length ? h`<div class="wrap"><div class="head"><h2>From my notebook</h2><a class="scribble" href="/blog">Read the blog</a></div><ul class="leaves">${posts.map(card)}</ul></div>` : raw('')).html;

export const notFound = () => ({
  title: 'Page not found | Munna Kumar', description: 'This page isn’t here.', path: '/404', noindex: true,
  body: h`<div class="wrap info"><h1 class="title">This page is torn out</h1><p class="lead">The address may have a typing mistake, or the page has moved.</p><p class="actions"><a class="button" href="/blog">See all posts</a><a class="scribble" href="/">Go to the home page</a></p></div>`,
});

const xml = (s) => esc(s);
export const sitemap = (site, posts, topics, infoDate, tools = []) => {
  const at = (ms) => iso(ms);
  const newest = posts.reduce((n, p) => Math.max(n, p.revised_at ?? p.publish_at), 0);
  const one = (path, last, image) => `<url><loc>${xml(site + path)}</loc>${last ? `<lastmod>${at(last)}</lastmod>` : ''}${image ? `<image:image><image:loc>${xml(site + image)}</image:loc></image:image>` : ''}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[
    one('/'), ...(posts.length ? [one('/blog', newest)] : []), one('/about', infoDate), one('/contact', infoDate), one('/privacy', infoDate), one('/terms', infoDate), ...tools.map((t) => one(t)),
    ...topics.filter((t) => t.n > 1).map((t) => one(`/blog/topic/${t.topic_slug}`, t.last)), ...posts.map((p) => one(to(p), p.revised_at ?? p.publish_at, p.cover)),
  ].join('\n')}\n</urlset>\n`;
};
export const feed = (site, posts) => `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Munna Kumar’s blog</title><link>${site}/blog</link><description>Dynamics 365 Finance &amp; Operations, X++, integrations and web apps.</description><atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml"/>\n${posts.map((p) => `<item><title>${xml(p.title)}</title><link>${xml(site + to(p))}</link><guid isPermaLink="true">${xml(site + to(p))}</guid><pubDate>${new Date(p.publish_at).toUTCString()}</pubDate>${p.topic ? `<category>${xml(p.topic)}</category>` : ''}<description>${xml(p.description)}</description></item>`).join('\n')}\n</channel></rss>\n`;
