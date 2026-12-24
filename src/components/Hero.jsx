import { person, stats } from '../content.js';
import { Line, Logo } from './Icon.jsx';

const [before, accent, after] = person.headline;

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1>{before}<span>{accent}</span>{after}</h1>
          <p>{person.intro}</p>
          <div className="actions">
            <a className="button" href="#projects">See my projects</a>
            <a className="button ghost" href="#experience">My experience</a>
          </div>
          <dl className="stats">
            {stats.map((s) => <div key={s.big}><dt>{s.small}</dt><dd>{s.big}</dd></div>)}
          </dl>
        </div>
        <div className="portrait">
          <div className="orbit" aria-hidden="true" />
          <div className="disc"><img src="/images/munna-kumar.webp" width="1138" height="1365" alt="Munna Kumar in a navy blazer and white shirt" fetchPriority="high" /></div>
          <span className="chip c1" aria-hidden="true"><Logo name="React" /></span>
          <span className="chip c2" aria-hidden="true">X++</span>
          <span className="chip c3" aria-hidden="true"><Logo name="Python" /></span>
          <span className="chip c4" aria-hidden="true"><Logo name="Node.js" /></span>
          <pre className="snippet" aria-hidden="true"><em>ttsbegin</em>;{'\n'}salesTable.<q>insert</q>();{'\n'}<em>ttscommit</em>;</pre>
          <p className="badge"><Line name="shield" /><span><b>Microsoft certified</b>D365, Azure, Power Platform</span></p>
        </div>
      </div>
    </section>
  );
}
