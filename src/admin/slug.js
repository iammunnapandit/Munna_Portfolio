// Makes a link from a title. Hindi letters are written the way people type them in English.
const vowels = { अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', ऑ: 'o', ऍ: 'e' };
const signs = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e' };
const letters = { क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'n', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'f', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh', ष: 'sh', स: 's', ह: 'h', ळ: 'l' };
const dotted = { ज: 'z', फ: 'f', ड: 'd', ढ: 'dh', क: 'q', ख: 'kh', ग: 'g' };

const whole = { में: 'mein', मैं: 'main', और: 'aur', है: 'hai', हैं: 'hain', यह: 'yah', लिए: 'liye', बैच: 'batch', जॉब: 'job', फेल: 'fail', फ़ेल: 'fail', कोड: 'code', डेटा: 'data', डाटा: 'data', ऐप: 'app', एरर: 'error', फ़ाइल: 'file', फाइल: 'file', क्लास: 'class', टेबल: 'table', रिपोर्ट: 'report', सर्वर: 'server' };

function hindi(word) {
  if (whole[word]) return whole[word];
  const c = [...word];
  let out = '';
  for (let i = 0; i < c.length; i++) {
    const x = c[i];
    if (letters[x]) {
      const afterVowel = /[aeiou]$/.test(out);
      const dot = c[i + 1] === '\u093c';
      if (dot) i++;
      out += dot ? dotted[x] ?? letters[x] : letters[x];
      const next = c[i + 1];
      if (next === '\u094d') { i++; continue; }
      if (signs[next] || i >= c.length - 1) continue; // the last letter of a word is usually said without its "a"
      // Neither is a middle one between two spoken vowels: सरकारी is sarkari, not sarakari.
      const after = c[i + 2] === '\u093c' ? c[i + 3] : c[i + 2];
      if (!(afterVowel && letters[next] && signs[after])) out += 'a';
    } else if (x === 'ए' && /[aeiou]$/.test(out)) out += 'ye';
    else out += signs[x] ?? vowels[x] ?? ({ 'ं': 'n', 'ँ': 'n', 'ः': 'h' }[x] ?? (/[०-९]/.test(x) ? String(x.charCodeAt(0) - 0x966) : ''));
  }
  return out;
}
export function slugify(title, max = 70) {
  const s = title.normalize('NFC').replace(/[\u0958-\u095f]/g, (x) => x.normalize('NFD')).replace(/[\u0900-\u097f]+/g, hindi)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/x\+\+/g, 'xpp').replace(/c\+\+/g, 'cpp').replace(/c#/g, 'csharp').replace(/&/g, ' and ').replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (s.length <= max) return s;
  const cut = s.slice(0, max + 1);
  return cut.slice(0, cut.lastIndexOf('-') > 20 ? cut.lastIndexOf('-') : max).replace(/-+$/, '');
}
export const typedSlug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').replace(/-{2,}/g, '-').slice(0, 90);
