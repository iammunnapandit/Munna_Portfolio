import { certificates } from '../content.js';

const file = (code, ext) => `/certificates/${code.toLowerCase()}.${ext}`;

export default function Certificates() {
  return (
    <section className="certificates wrap" id="certificates">
      <h2 data-in>Microsoft certifications</h2>
      <ul>
        {certificates.map((c, i) => (
          <li key={c.code} data-in style={{ '--d': `${(i % 3) * 0.08}s` }}>
            <a href={file(c.code, 'pdf')} target="_blank" rel="noopener">
              <span className="paper"><img src={file(c.code, 'webp')} width="1012" height="700" alt="" loading="lazy" /></span>
              <strong>{c.name}</strong>
              <span className="meta"><span>{c.code}</span><span>{c.earned}</span></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
