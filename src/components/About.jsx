import { about } from '../content.js';

export default function About() {
  return (
    <section className="about wrap" id="about">
      <h2>I speak <mark>ERP</mark> and I speak <mark>React</mark></h2>
      <p className="hand also">also Bhojpuri, Hindi and English</p>
      <div className="desk">
        <div className="page">
          <span className="rings" aria-hidden="true" />
          {about.text.map((t) => <p key={t}>{t}</p>)}
        </div>
        <ul className="notes">
          {about.notes.map((n) => <li key={n.small} className={`note ${n.color}`}><b>{n.big}</b><span>{n.small}</span></li>)}
        </ul>
      </div>
    </section>
  );
}
