const words = 'internal final class public static void container int for if select firstonly where ttsbegin ttscommit await const true new';
const pattern = new RegExp(`(//.*$)|('[^']*'|\`[^\`]*\`)|\\b(${words.replaceAll(' ', '|')})\\b|\\b(\\d+)\\b`, 'g');
const kinds = ['note', 'text', 'word', 'num'];

function paint(line) {
  const out = [];
  let at = 0;
  for (const m of line.matchAll(pattern)) {
    if (m.index > at) out.push(line.slice(at, m.index));
    out.push(<span key={m.index} className={`c-${kinds[m.slice(1).findIndex((g) => g !== undefined)]}`}>{m[0]}</span>);
    at = m.index + m[0].length;
  }
  out.push(line.slice(at));
  return out;
}

export default function Code({ children, active, numbers }) {
  return (
    <pre className={`code ${numbers ? 'numbered' : ''}`} tabIndex="0"><code>
      {children.split('\n').map((l, i) => <span key={i} className={`line ${active === i + 1 ? 'now' : ''}`}>{paint(l)}{'\n'}</span>)}
    </code></pre>
  );
}
