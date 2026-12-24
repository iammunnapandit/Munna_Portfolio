import { experience } from '../content.js';

export default function Experience() {
  return (
    <section className="experience" id="experience">
      <div className="wrap">
        <h2 data-in>Experience</h2>
        <ol>
          {experience.map((e) => (
            <li key={e.when} className={e.now ? 'now' : ''} data-in>
              <p className="when">{e.when}</p>
              <div>
                <h3>{e.title}</h3>
                <p className="org">{e.org}</p>
                <ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
