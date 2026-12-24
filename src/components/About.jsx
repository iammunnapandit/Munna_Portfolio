import { about } from '../content.js';

export default function About() {
  return (
    <section className="about wrap" id="about">
      <div data-in>
        <h2>{about.title}</h2>
        {about.text.map((t) => <p key={t}>{t}</p>)}
      </div>
      <dl data-in>
        {about.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </section>
  );
}
