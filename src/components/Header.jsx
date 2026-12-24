import { useEffect, useState } from 'react';
import { person } from '../content.js';

const links = [['About', 'about'], ['Skills', 'skills'], ['Experience', 'experience'], ['Projects', 'projects'], ['Certificates', 'certificates']];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    const check = () => setMoved(scrollY > 12);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    check();
    addEventListener('scroll', check, { passive: true });
    addEventListener('keydown', esc);
    return () => { removeEventListener('scroll', check); removeEventListener('keydown', esc); };
  }, []);
  return (
    <header className={`top ${moved || open ? 'moved' : ''}`}>
      <div className="wrap">
        <a className="brand" href="#home">{person.name}</a>
        <button className="menu" aria-expanded={open} aria-controls="links" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        <nav id="links" className={open ? 'open' : ''} aria-label="Main" onClick={(e) => e.target.closest('a') && setOpen(false)}>
          {links.map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}
          <a className="button small" href="#contact">Contact me</a>
        </nav>
      </div>
    </header>
  );
}
