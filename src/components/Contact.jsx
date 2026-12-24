import { useState } from 'react';
import { person } from '../content.js';
import { Line } from './Icon.jsx';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(person.email); setCopied(true); setTimeout(() => setCopied(false), 2200); }
    catch { location.href = `mailto:${person.email}`; }
  }
  return (
    <footer className="contact" id="contact">
      <div className="wrap">
        <div className="contact-panel">
        <h2>Let’s work together</h2>
        <p>Have a Dynamics 365 project, a web app to build, or a role to fill? Send me an email and I’ll get back to you.</p>
        <div className="mail">
          <a href={`mailto:${person.email}`}>{person.email}</a>
          <button onClick={copy} aria-live="polite"><Line name="copy" />{copied ? 'Copied' : 'Copy'}</button>
        </div>
        </div>
        <div className="foot">
          <span>{person.name}</span>
          <a href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={person.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </div>
    </footer>
  );
}
