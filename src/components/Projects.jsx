import { useState } from 'react';
import { featured, projects } from '../content.js';
import { art } from './Doodles.jsx';

const Code = ({ href, name }) => <a className="button small paper-button" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} code on GitHub`}>Code on GitHub</a>;

export default function Projects() {
  const [front, setFront] = useState(0);
  const n = featured.shots.length;
  return (
    <section className="projects wrap" id="projects">
      <h2>Things I’ve <mark>built</mark></h2>
      <div className="feature">
        <button className="prints" onClick={() => setFront((front + 1) % n)} aria-label={`Showing ${featured.shots[front].label}. Show the next screenshot`}>
          {featured.shots.map((s, i) => (
            <span key={s.src} className="print" data-at={(i - front + n) % n}>
              <img src={s.src} width="1800" height="1125" alt={`StudyNotion ${s.label.toLowerCase()}`} loading="lazy" />
              <span>{s.label}</span>
            </span>
          ))}
        </button>
        <div className="feature-copy">
          <h3>{featured.name}</h3>
          <p>{featured.text}</p>
          <ul className="tags">{featured.tools.map((t) => <li key={t}>{t}</li>)}</ul>
          <Code href={featured.link} name={featured.name} />
          <p className="hand">click the photos, there are three</p>
        </div>
      </div>
      <ul className="more">
        {projects.map((p) => {
          const Pic = art[p.art];
          return (
            <li key={p.name}>
              <div className={`pic ${p.color}`}><Pic /></div>
              <h3>{p.name}</h3>
              <p>{p.text}</p>
              <ul className="tags">{p.tools.map((t) => <li key={t}>{t}</li>)}</ul>
              {p.link && <Code href={p.link} name={p.name} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
