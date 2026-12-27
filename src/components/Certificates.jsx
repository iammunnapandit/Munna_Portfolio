import { certificates } from '../content.js';
import { Torn } from './Doodles.jsx';

export default function Certificates() {
  return (
    <section className="certs paper" id="certificates">
      <Torn seed={59} />
      <div className="wrap">
        <div className="head">
          <h2>Six exams, <mark>six passes</mark></h2>
          <p className="hand">click one to open{' '}<br />the real certificate</p>
        </div>
        <ul className="wall">
          {certificates.map((c) => (
            <li key={c.code}>
              <a href={`/certificates/${c.code.toLowerCase()}.pdf`} target="_blank" rel="noopener noreferrer">
                <i className="tape" />
                <img src={`/certificates/${c.code.toLowerCase()}.webp`} width="1013" height="727" alt="" loading="lazy" />
                <b>{c.code}</b>
                <span>{c.name}</span>
                <small>{c.earned}</small>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
