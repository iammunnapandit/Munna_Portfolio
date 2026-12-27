import { useEffect, useRef, useState } from 'react';
import { job } from '../content.js';
import Code from './Code.jsx';
import { Chai, Torn } from './Doodles.jsx';

export default function RunMe() {
  const [n, setN] = useState(-1); // how many messages have been written, -1 before the first run
  const [cups, setCups] = useState(0);
  const timer = useRef(0);
  const total = job.log.length;
  const running = n >= 0 && n < total;

  useEffect(() => {
    if (!running) return;
    timer.current = setTimeout(() => setN(n + 1), n === 0 ? 350 : 520);
    return () => clearTimeout(timer.current);
  }, [n, running]);

  const run = () => { if (!running) { setCups(0); setN(0); } };
  const lines = [...job.log.slice(0, Math.max(0, n)), ...Array.from({ length: cups }, (_, i) => [0, i ? `Cup number ${i + 1}. Living well.` : 'Chai refilled. Thank you!'])];

  return (
    <section className="runme" id="runme">
      <Torn seed={29} />
      <div className="wrap">
        <div className="head">
          <h2>Read me. Then run me.</h2>
          <p className="hand">how I’d introduce myself{' '}<br />to a compiler</p>
        </div>
        <div className="console">
          <div className="listing"><Code numbers active={running && n > 0 ? job.log[n - 1][0] : 0}>{job.code}</Code></div>
          <div className="infolog">
            <div className="infolog-bar"><b>Infolog</b><button className="button small" aria-disabled={running} onClick={run}>{running ? 'Running' : n < 0 ? 'Run' : 'Run again'}</button></div>
            <ul aria-live="polite">
              {lines.map(([, text, kind], i) => <li key={i} className={kind}><i>{kind ? '!' : 'i'}</i>{text}</li>)}
              {n < 0 && <li className="hand">press Run, the messages land here</li>}
            </ul>
            {n === total && <button className="refill" onClick={() => setCups(Math.min(4, cups + 1))}><Chai /><span>{cups < 4 ? 'refill the chai' : 'okay, enough chai'}</span></button>}
          </div>
        </div>
      </div>
    </section>
  );
}
