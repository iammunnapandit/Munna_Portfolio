import { useState } from 'react';
import { person } from '../content.js';
import { Chai, Torn } from './Doodles.jsx';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(person.email); setCopied(true); setTimeout(() => setCopied(false), 2200); }
    catch { location.href = `mailto:${person.email}`; }
  }
  return (
    <footer className="contact" id="contact">
      <Torn seed={83} />
      <div className="wrap">
        <h2>Stuck on something? <span>Write to me.</span></h2>
        <div className="envelope">
          <div className="stamp-paper"><Chai /><span>India</span></div>
          <svg className="postmark" viewBox="0 0 200 90" fill="none" aria-hidden="true"><circle cx="45" cy="45" r="36" /><circle cx="45" cy="45" r="25" /><path d="M86 24c14-9 28 9 42 0s28 9 42 0 20 4 26 0M88 39c14-9 28 9 42 0s28 9 42 0 18 4 24 0M88 54c14-9 28 9 42 0s28 9 42 0 18 4 24 0M86 69c14-9 28 9 42 0s28 9 42 0 20 4 26 0" /></svg>
          <p className="hand">To: Munna Kumar</p>
          <a className="email" href={`mailto:${person.email}`}>{person.email}</a>
          <div className="actions">
            <button className="button" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy email'}</button>
            <a className="button paper-button" href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className="button paper-button" href={person.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a className="button paper-button" href={person.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>
          </div>
        </div>
        <ul className="foot-links"><li><a href="/blog">Blog</a></li><li><a href="/tools">Tools</a></li><li><a href="/about">About</a></li><li><a href="/contact">Contact</a></li><li><a href="/privacy">Privacy</a></li><li><a href="/terms">Terms</a></li></ul>
        <p className="foot">© 2026 Munna Kumar</p>
      </div>
    </footer>
  );
}
