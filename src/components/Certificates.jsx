import { certificates } from '../content.js';
import { Torn } from './Doodles.jsx';

const Wall = ({ list, className }) => (
  <ul className={`wall ${className}`}>
    {list.map((c) => (
      <li key={c.code}>
        <a href={c.link} target="_blank" rel="noopener noreferrer">
          <i className="tape" />
          <img src={`/certificates/${c.code.toLowerCase()}.webp`} width="900" height="583" alt="" loading="lazy" />
          <b>{c.code}</b>
          <span>{c.name}</span>
          <small>{c.earned}</small>
        </a>
      </li>
    ))}
  </ul>
);

export default function Certificates() {
  return (
    <section className="certs paper" id="certificates">
      <Torn seed={59} />
      <div className="wrap">
        <div className="head">
          <h2>Ten exams, <mark>ten passes</mark></h2>
          <p className="hand">click one to check it{' '}<br />on Microsoft’s own site</p>
        </div>
        <Wall list={certificates.main} className="big" />
        <Wall list={certificates.basics} className="basics" />
      </div>
    </section>
  );
}
