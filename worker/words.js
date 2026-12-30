// The small words around a post, in the language of the post.
export const words = {
  en: { min: (n) => `${n} min read`, updated: 'Updated', contents: 'On this page', share: 'Share this', copy: 'Copy link', copied: 'Copied', related: 'Read next', all: 'All posts', by: 'Written by', about: 'I work on Dynamics 365 Finance & Operations in X++, and build the React apps that talk to it.', more: 'More about me', draft: 'Preview. Only you can see this.', home: 'Home', blog: 'Blog',
    series: 'Series', part: (n, of) => `Part ${n} of ${of}`, helpful: 'Was this helpful?', yes: 'Yes', no: 'No', thanks: 'Thank you. Good to know.', sorry: 'Thanks for telling me. If something is missing, write it in a comment or email me.',
    comments: 'Comments', ask: 'Got a question?', write: 'Write a comment', rule: 'I read every comment before it shows here. Your name and comment will be public, so leave out passwords, company data and phone numbers.', name: 'Your name', comment: 'Your comment', send: 'Send',
    join: 'Get new posts by email', joinHelp: 'One short email when I publish something. Stop any time with one click.', email: 'Your email', joinButton: 'Subscribe' },
  hi: { min: (n) => `${n} मिनट`, updated: 'अपडेट', contents: 'इस पोस्ट में', share: 'शेयर करें', copy: 'लिंक कॉपी करें', copied: 'कॉपी हो गया', related: 'आगे पढ़ें', all: 'सभी पोस्ट', by: 'लेखक', about: 'मैं Dynamics 365 Finance & Operations में X++ पर काम करता हूँ और उससे जुड़ने वाले React ऐप बनाता हूँ।', more: 'मेरे बारे में', draft: 'प्रीव्यू। यह सिर्फ़ आपको दिख रहा है।', home: 'होम', blog: 'ब्लॉग',
    series: 'सीरीज़', part: (n, of) => `${of} में से भाग ${n}`, helpful: 'क्या यह पोस्ट काम आई?', yes: 'हाँ', no: 'नहीं', thanks: 'धन्यवाद। जानकर अच्छा लगा।', sorry: 'बताने के लिए धन्यवाद। कुछ छूट गया हो तो कमेंट में लिखें या मुझे ईमेल करें।',
    comments: 'कमेंट', ask: 'कोई सवाल है?', write: 'कमेंट लिखें', rule: 'हर कमेंट मैं पढ़ता हूँ, उसके बाद ही वह यहाँ दिखता है। आपका नाम और कमेंट सबको दिखेगा, इसलिए पासवर्ड, कंपनी का डेटा या फ़ोन नंबर न लिखें।', name: 'आपका नाम', comment: 'आपका कमेंट', send: 'भेजें',
    join: 'नई पोस्ट ईमेल पर पाएँ', joinHelp: 'नई पोस्ट आने पर एक छोटा ईमेल। जब चाहें एक क्लिक में बंद करें।', email: 'आपका ईमेल', joinButton: 'सब्सक्राइब करें' },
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
