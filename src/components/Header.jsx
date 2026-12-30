import { useEffect, useRef, useState } from 'react';

const links = [['About', 'about'], ['Experience', 'experience'], ['What I do', 'skills'], ['Projects', 'projects'], ['Certificates', 'certificates']];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState('');
  const line = useRef(null);
  const [dark, setDark] = useState(false);

  // index.html sets the theme before anything is drawn, so read it from there.
  useEffect(() => setDark(document.documentElement.dataset.theme === 'dark'), []);
  function flip() {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* private window */ }
    setDark(!dark);
  }

  useEffect(() => {
    const spy = () => {
      const mid = innerHeight * 0.4;
      line.current?.style.setProperty('--p', Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4));
      const now = links.map(([, id]) => id).filter((id) => document.getElementById(id)?.getBoundingClientRect().top <= mid).pop() ?? '';
      const end = document.getElementById('contact')?.getBoundingClientRect().top <= mid;
      setHere(end ? '' : now);
    };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    spy();
    addEventListener('scroll', spy, { passive: true });
    addEventListener('keydown', esc);
    return () => { removeEventListener('scroll', spy); removeEventListener('keydown', esc); };
  }, []);

  return (
    <header className="top">
      <div className="wrap">
        <a className="logo" href="#home" aria-label="Munna Kumar, back to top">MK</a>
        <nav id="links" className={open ? 'open' : ''} aria-label="Main" onClick={(e) => e.target.closest('a') && setOpen(false)}>
          {links.map(([label, id]) => <a key={id} href={`#${id}`} aria-current={here === id ? 'true' : undefined}>{label}</a>)}
          <a href="/blog">Blog</a>
          <a href="/tools">Tools</a>
          <a className="only-menu" href="#contact">Contact me</a>
        </nav>
        <button className="round" onClick={flip} aria-label={dark ? 'Switch to light paper' : 'Switch to dark paper'}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {dark ? <path d="M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9M12 2v1.500M12 20.500V22M2 12h1.500M20.500 12H22M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1" /> : <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z" />}
          </svg>
        </button>
        <a className="button small" href="#contact">Contact me</a>
        <button className="round menu" aria-expanded={open} aria-controls="links" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d={open ? 'M5 5l14 14M19 5 5 19' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
        </button>
      </div>
      <div className="progress" ref={line} aria-hidden="true"><i />
        <svg viewBox="0 0 64 24" stroke="#15131c" strokeWidth="2.500" strokeLinejoin="round"><path d="M2 12 15 4h41v16H15z" fill="#ffc629" /><path d="M2 12 15 4v16z" fill="#fff" /><path d="M50 4h9a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-9z" fill="#ffb3cb" /></svg>
      </div>
    </header>
  );
}
