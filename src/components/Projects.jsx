import { featured, projects } from '../content.js';
import { Line, Tools } from './Icon.jsx';

const Code = ({ href, name }) => <a className="code-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} code on GitHub`}>View code <Line name="out" /></a>;

export default function Projects() {
  return (
    <section className="projects wrap" id="projects">
      <h2 data-in>Projects</h2>
      <article className="feature" data-in>
        <div className="feature-copy">
          <h3>{featured.name}</h3>
          <p>{featured.text}</p>
          <Tools list={featured.tools} />
          <Code href={featured.link} name={featured.name} />
        </div>
        <div className="screens">
          <img src={featured.main.src} alt={featured.main.alt} width="1800" height="1125" loading="lazy" />
        </div>
      </article>
      <div className="others">
        {projects.map((p, i) => (
          <article key={p.name} data-in style={{ '--d': `${i * 0.08}s` }}>
            <div className="others-head"><h3>{p.name}</h3>{p.link && <Code href={p.link} name={p.name} />}</div>
            <p>{p.text}</p>
            <Tools list={p.tools} />
          </article>
        ))}
      </div>
    </section>
  );
}
