import { person, teaching } from '../content.js';
import { Torn } from './Doodles.jsx';
import Video from './Video.jsx';

export default function Teach() {
  return (
    <section className="teach" id="teaching">
      <Torn seed={67} />
      <div className="wrap">
        <h2>I also teach this stuff</h2>
        <div className="class">
          <Video {...teaching.video} />
          <div className="chalk">
            <p className="hand">{teaching.when}</p>
            <ol>{teaching.topics.map((t) => <li key={t}>{t}</li>)}</ol>
            <a className="button small" href={person.youtube} target="_blank" rel="noopener noreferrer">My YouTube channel</a>
          </div>
        </div>
      </div>
      <div className="ledge" aria-hidden="true"><i /><i /><i /><b /></div>
    </section>
  );
}
