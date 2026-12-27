import { useEffect, useState } from 'react';

// A notebook cover that opens on the first visit of a session. A click or a scroll opens it sooner.
// index.html adds `covered` for a first visit; without it the CSS keeps the cover hidden.
export default function Cover() {
  const [state, setState] = useState('closed');

  useEffect(() => {
    const root = document.documentElement;
    if (state === 'closed') {
      if (!root.classList.contains('covered')) { setState('gone'); return; }
      const open = () => setState('open');
      const t = setTimeout(open, 1650);
      const on = ['pointerdown', 'wheel', 'keydown', 'touchmove'];
      on.forEach((e) => addEventListener(e, open, { passive: true, once: true }));
      return () => { clearTimeout(t); on.forEach((e) => removeEventListener(e, open)); };
    }
    if (state === 'open') {
      try { sessionStorage.setItem('opened', '1'); } catch { /* private window */ }
      const a = setTimeout(() => root.classList.remove('covered'), 380);
      const b = setTimeout(() => setState('gone'), 1150);
      return () => { clearTimeout(a); clearTimeout(b); };
    }
    root.classList.remove('covered');
  }, [state]);

  if (state === 'gone') return null;
  return (
    <div className={`cover ${state}`} aria-hidden="true">
      <div className="cover-board">
        <div className="cover-label">
          <b>Portfolio</b>
          <p><span><i lang="hi">नाम</i> Name</span><em style={{ '--i': 0 }}>Munna Kumar</em></p>
          <p><span><i lang="hi">विषय</i> Subject</span><em style={{ '--i': 1 }}>X++ and React</em></p>
          <p><span><i lang="hi">कक्षा</i> Class</span><em style={{ '--i': 2 }}>Consultant</em></p>
        </div>
      </div>
    </div>
  );
}
