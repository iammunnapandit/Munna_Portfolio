import { words } from '../content.js';

export default function Words() {
  return (
    <section className="words paper" id="words">
      <div className="wrap">
        <h2>What <mark>teammates</mark> say</h2>
        <ul className="chits">
          {words.list.map((w) => (
            <li key={w.who}>
              <i className={`pin ${w.color}`} />
              <blockquote>{w.text}</blockquote>
              <p><b>{w.who}</b> {w.how}</p>
            </li>
          ))}
        </ul>
        <a className="scribble" href={words.all} target="_blank" rel="noopener noreferrer">read them in full on LinkedIn</a>
      </div>
    </section>
  );
}
