import { skills } from '../content.js';
import { Line, Tools } from './Icon.jsx';

const icons = ['erp', 'link', 'web', 'cloud'];

export default function Skills() {
  return (
    <section className="skills wrap" id="skills">
      <h2 data-in>Skills</h2>
      <div className="skill-grid">
        {skills.map((s, i) => (
          <article key={s.title} className={i === 0 ? 'main' : ''} data-in style={{ '--d': `${i * 0.08}s` }}>
            <span className="tile"><Line name={icons[i]} /></span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <Tools list={s.tools} />
          </article>
        ))}
      </div>
    </section>
  );
}
