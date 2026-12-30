// What is sent to the backend when a post is saved.
import { render } from './render.js';
import { slugify } from './slug.js';

export const empty = { title: '', description: '', seo_title: '', focus: '', lang: 'en', topic: '', slug: '', autoSlug: true, cover: '', cover_alt: '', cover_w: 0, cover_h: 0, share_image: '', doc: null, status: 'draft', publish_at: null, series: '', part: 0 };
export function bodyOf(x, version) {
  const { html, toc, text, words, minutes } = render(x.doc ?? { type: 'doc' }, { lang: x.lang });
  const topic = x.topic.trim();
  return { ...x, topic, topic_slug: topic ? slugify(topic, 40) || 'topic-1' : '', doc: x.doc ? JSON.stringify(x.doc) : '', html, toc, text, words, minutes, slug: x.slug.replace(/-+$/, ''), auto_slug: x.autoSlug, version };
}
