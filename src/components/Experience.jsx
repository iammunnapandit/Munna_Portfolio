import { experience } from '../content.js';
import Logo from './Logo.jsx';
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
                <div className="logo-card"><i className="tape" /><Logo name={j.org} file={j.logo} /></div>
                <div>
                  <h3>{j.title}</h3>
                  {j.place && <p className="hand">{j.place}</p>}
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
