import { experience } from '../content.js';
import { Tick, Torn } from './Doodles.jsx';

export default function Experience() {
  return (
    <section className="work" id="experience">
      <Torn seed={11} />
      <div className="wrap">
        <div className="head">
          <h2>Where I’ve worked</h2>
          <p className="hand">keep scrolling,{' '}<br />the files stack up</p>
        </div>
        <ol className="files">
          {experience.map((j, i) => (
            <li key={j.org} className={`file ${j.color}`} style={{ '--i': i }}>
              <span className="tab">{j.when}</span>
              <div className="folder">
                <div>
                  <h3>{j.title}</h3>
                  <p className="hand">{j.org}</p>
                  {j.now && <span className="stamp">I’m here now</span>}
                </div>
                <ul className="ticks">{j.points.map((p, n) => <li key={p} style={{ '--n': n }}><Tick />{p}</li>)}</ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
