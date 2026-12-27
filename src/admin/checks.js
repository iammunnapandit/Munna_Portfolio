// What to look at before a post goes out. None of these stop you; they are advice.
import { slugify } from './slug.js';

const has = (text, phrase) => text.toLowerCase().includes(phrase.toLowerCase());
export const notes = (r) => (r.text.match(/\[\[\s*Munna:/gi) ?? []).length; // places a draft left for your own words
export function checks(f, r) {
  const google = (f.seo_title || f.title).trim();
  const phrase = f.focus.trim();
  const noAlt = r.pictures.filter((p) => !p.alt.trim()).length + (f.cover && !f.cover_alt.trim() ? 1 : 0);
  return [
    ...(notes(r) ? [[false, 'Your own words are in', `${notes(r)} ${notes(r) === 1 ? 'note' : 'notes'} still to replace or delete. Each one starts with [[Munna:`]] : []),
    [google.length >= 25 && google.length <= 65, 'The title is 25 to 65 letters', `It’s ${google.length} now. Google cuts long ones.`],
    [f.description.trim().length >= 70 && f.description.trim().length <= 160, 'The description is 70 to 160 letters', `It’s ${f.description.trim().length} now.`],
    [Boolean(phrase), 'You’ve chosen a main phrase', 'What would someone type in Google to find this post?'],
    ...(phrase ? [
      [has(google, phrase), 'The main phrase is in the title', 'Put it near the start if it reads naturally.'],
      [has(r.opening, phrase), 'The main phrase is in the first two paragraphs', 'Say early what the post is about.'],
      [!slugify(phrase) || f.slug.includes(slugify(phrase)), 'The main phrase is in the link', 'You can change the link until the post is live.'],
    ] : []),
    [r.toc.filter((t) => t.level === 2).length >= 2, 'There are at least two headings', 'They break the post up and make the contents list.'],
    [r.words >= 600, 'The post goes deep enough to be useful', `It’s ${r.words} words now. There’s no rule, but a post under 600 often leaves the reader with questions.`],
    [Boolean(f.cover), 'There’s a cover picture', 'Your own screenshot is better than a stock photo.'],
    [noAlt === 0, 'Every picture has a description', `${noAlt} ${noAlt === 1 ? 'doesn’t' : 'don’t'}. Google and blind readers depend on it.`],
    [r.inward > 0, 'It links to another page of yours', 'Link a word to one of your other posts.'],
  ].map(([ok, label, help]) => ({ ok, label, help }));
}
export const missing = (f, r) => [[!f.title.trim(), 'a title'], [!f.description.trim(), 'a short description'], [!f.topic.trim(), 'a topic'], [!r.words, 'some text'], [notes(r), 'your own words where it says [[Munna: …]]']].filter(([x]) => x).map(([, x]) => x);
