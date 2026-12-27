import { person } from '../content.js';
import Logo from './Logo.jsx';
import { Arrow, Burst, Chai, Database, Pointer } from './Doodles.jsx';

const stickers = [['X++', 'mint'], ['Dynamics 365', 'sky'], ['React', 'pink'], ['Azure', 'sun']];

// The stickers can be picked up and moved with a mouse.
function pick(e) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget, x0 = e.clientX - (el.dx || 0), y0 = e.clientY - (el.dy || 0);
  e.preventDefault();
  el.setPointerCapture(e.pointerId);
  el.classList.add('held');
  const move = (m) => { el.dx = m.clientX - x0; el.dy = m.clientY - y0; el.style.translate = `${el.dx}px ${el.dy}px`; };
  const drop = () => { el.classList.remove('held'); el.removeEventListener('pointermove', move); };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', drop, { once: true });
  el.addEventListener('pointercancel', drop, { once: true });
}

// The photo leans a little towards the mouse.
function lean(e) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget, b = el.getBoundingClientRect();
  el.style.setProperty('--x', ((e.clientX - b.left) / b.width - 0.5).toFixed(3));
  el.style.setProperty('--y', ((e.clientY - b.top) / b.height - 0.5).toFixed(3));
}
const level = (e) => { e.currentTarget.style.setProperty('--x', 0); e.currentTarget.style.setProperty('--y', 0); };

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="wrap">
        <div className="hero-copy">
          <p className="hello"><span lang="hi">नमस्ते!</span> I’m <Arrow /></p>
          <div className="name">
            <h1 aria-label={`${person.first} ${person.last}`}>
              {[...person.first].map((l, i) => <span key={i} style={{ '--i': i }} aria-hidden="true">{l}</span>)}
              <em aria-hidden="true">{person.last}</em>
            </h1>
            <svg className="swoosh" viewBox="0 0 700 40" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="M8 24C160 6 420 4 690 14 520 14 330 20 196 34" pathLength="1" /></svg>
            {stickers.map(([t, c], i) => <span key={t} className={`sticker s${i + 1} ${c}`} style={{ '--i': i }} onPointerDown={pick}>{t}</span>)}
          </div>
          <p className="intro">{person.intro}</p>
          <div className="actions">
            <a className="button" href="#projects">See my work</a>
            <a className="scribble" href="#contact">or say hello</a>
          </div>
        </div>
        <figure className="me" onPointerMove={lean} onPointerLeave={level}>
          <div className="me-card"><img src="/images/munna-sticker.webp" width="872" height="1010" alt="Munna Kumar in a navy blazer and white shirt" fetchPriority="high" /></div>
          <figcaption>{person.now.role} <Logo name={person.now.org} file={person.now.logo} /></figcaption>
          <Burst className="d-burst" />
          <Chai className="d-chai" />
        </figure>
        <Database className="d-db" />
        <Pointer className="d-pointer" />
      </div>
    </section>
  );
}
