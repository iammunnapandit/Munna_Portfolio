// The small words around a post, in the language of the post.
export const words = {
  en: { min: (n) => `${n} min read`, updated: 'Updated', contents: 'On this page', share: 'Share this', copy: 'Copy link', copied: 'Copied', related: 'Read next', all: 'All posts', by: 'Written by', about: 'I work on Dynamics 365 Finance & Operations in X++, and build the React apps that talk to it.', more: 'More about me', draft: 'Preview. Only you can see this.', home: 'Home', blog: 'Blog' },
  hi: { min: (n) => `${n} मिनट`, updated: 'अपडेट', contents: 'इस पोस्ट में', share: 'शेयर करें', copy: 'लिंक कॉपी करें', copied: 'कॉपी हो गया', related: 'आगे पढ़ें', all: 'सभी पोस्ट', by: 'लेखक', about: 'मैं Dynamics 365 Finance & Operations में X++ पर काम करता हूँ और उससे जुड़ने वाले React ऐप बनाता हूँ।', more: 'मेरे बारे में', draft: 'प्रीव्यू। यह सिर्फ़ आपको दिख रहा है।', home: 'होम', blog: 'ब्लॉग' },
};

const months = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'],
  hi: ['जन', 'फ़र', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'],
};
// Dates are shown in Indian time.
export function day(ms, lang = 'en') {
  const d = new Date(ms + 330 * 60e3);
  return `${d.getUTCDate()} ${(months[lang] ?? months.en)[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
export const iso = (ms) => `${new Date(ms + 330 * 60e3).toISOString().slice(0, 19)}+05:30`;
