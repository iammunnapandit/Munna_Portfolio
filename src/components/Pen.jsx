import { useEffect, useRef, useState } from 'react';

const colors = ['#ff6b47', '#2b59ff', '#2fbf71', '#ff4f93'];
const smooth = (p) => p.reduce((d, [x, y], i) => {
  if (!i) return `M${x} ${y}`;
  const [a, b] = p[i - 1];
  return `${d}Q${a} ${b} ${(a + x) / 2} ${(b + y) / 2}`;
}, '') + (p.length === 1 ? 'l.1 0' : '');

// Lets a visitor draw on the page. Nothing is saved: a refresh gives a clean sheet.
export default function Pen() {
  const [on, setOn] = useState(false);
  const [color, setColor] = useState(colors[0]);
  const [strokes, setStrokes] = useState([]);
  const [hint, setHint] = useState(false);
  const used = useRef(false), live = useRef(null), sheet = useRef(null);

  useEffect(() => {
    // The invitation shows once, for a few seconds, after the first screen.
    let t;
    const look = () => { if (used.current || scrollY < 500) return; used.current = true; setHint(true); t = setTimeout(() => setHint(false), 6000); };
    const esc = (e) => e.key === 'Escape' && setOn(false);
    look();
    addEventListener('scroll', look, { passive: true });
    addEventListener('keydown', esc);
    return () => { clearTimeout(t); removeEventListener('scroll', look); removeEventListener('keydown', esc); };
  }, []);

  const at = (e) => { const b = sheet.current.getBoundingClientRect(); return [Math.round(e.clientX - b.left), Math.round(e.clientY - b.top)]; };
  function down(e) {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current = [at(e)];
    setStrokes((s) => [...s, { color, d: smooth(live.current) }]);
  }
  function move(e) {
    if (!live.current) return;
    live.current.push(at(e));
    const d = smooth(live.current);
    setStrokes((s) => [...s.slice(0, -1), { ...s.at(-1), d }]);
  }
  const up = () => { live.current = null; };
  const toggle = () => { used.current = true; setHint(false); setOn(!on); };

  return (
    <>
      <svg ref={sheet} className={`sketch ${on ? 'on' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-hidden="true">
        {strokes.map((s, i) => <path key={i} d={s.d} stroke={s.color} />)}
      </svg>
      <div className={`pen ${on ? 'on' : ''}`} role="group" aria-label="Draw on the page">
        {on && <>
          {colors.map((c, i) => <button key={c} className="ink" style={{ background: c }} aria-label={`Pen colour ${i + 1}`} aria-pressed={c === color} onClick={() => setColor(c)} />)}
          <button className="pen-text" disabled={!strokes.length} onClick={() => setStrokes(strokes.slice(0, -1))}>Undo</button>
          <button className="pen-text" disabled={!strokes.length} onClick={() => setStrokes([])}>Clear</button>
        </>}
        {hint && !on && <span className="hand">draw on this page</span>}
        <button className="pen-main" aria-pressed={on} aria-label={on ? 'Put the pencil down' : 'Pick up a pencil and draw on this page'} onClick={toggle}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.300" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{on ? <path d="M5 12.500 10 18 19 6" /> : <path d="m4 20 1.200-5L16 4.200a2 2 0 0 1 2.800 0l1 1a2 2 0 0 1 0 2.800L9 18.800zM14 6.500l3.500 3.500" />}</svg>
        </button>
      </div>
    </>
  );
}
