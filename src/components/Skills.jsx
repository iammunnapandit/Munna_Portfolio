import { skills } from '../content.js';
import { art, Torn } from './Doodles.jsx';

export default function Skills() {
  return (
    <section className="skills paper" id="skills">
      <Torn seed={23} />
      <div className="wrap">
        <h2>What you can <mark>hand me</mark></h2>
        <ul className="cards">
          {skills.map((s) => {
            const Pic = art[s.art];
            return (
              <li key={s.title} className={`card ${s.color}`}>
                <Pic />
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <ul className="tags">{s.tools.map((t) => <li key={t}>{t}</li>)}</ul>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
