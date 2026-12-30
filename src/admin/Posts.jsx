import { useEffect, useRef, useState } from 'react';
import { call } from './api.js';
import { backup } from './backup.js';
import { bring } from './bring.js';

const day = (ms) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const kind = (p, now) => (p.status === 'draft' ? 'draft' : p.publish_at > now ? 'waiting' : 'live');
const names = { live: 'Live', draft: 'Drafts', waiting: 'Scheduled' };

export default function Posts({ posts, problem, go, refresh }) {
  const [show, setShow] = useState('all');
  const [gone, setGone] = useState(null);
  const [saving, setSaving] = useState('');
  const [step, setStep] = useState('');
  const [wrong, setWrong] = useState('');
  const pick = useRef(null);
  const now = Date.now();
  const list = posts?.map((p) => ({ ...p, kind: kind(p, now) })) ?? [];
  const seen = list.filter((p) => show === 'all' || p.kind === show);
  async function download() {
    setSaving('Collecting…');
    try { await backup((n, of) => setSaving(`${n} of ${of} pictures`)); setSaving(''); } catch (e) { setSaving(e.message); }
  }
  async function open(file) {
    if (!file) return;
    setWrong(''); setStep('Opening the file…');
    try { const post = await bring(file, setStep); refresh(); go(`/admin/post/${post.id}`); } catch (e) { setWrong(e.message); setStep(''); }
  }
  return (
    <main className="wrap plain">
      <div className="page-head"><h1>Your posts</h1><div className="head-buttons"><button className="button paper-button" onClick={() => pick.current.click()} disabled={Boolean(step)}>Open a draft file</button><a className="button" href="/admin/new" onClick={go}>Write a post</a></div>
        <input ref={pick} type="file" accept=".html,.htm,text/html" hidden onChange={(e) => { open(e.target.files[0]); e.target.value = ''; }} /></div>
      {step && <p role="status">{step}</p>}
      {wrong && <p className="problem" role="alert">{wrong}</p>}
      {problem && <p className="problem" role="alert">{problem}</p>}
      {posts && posts.length > 0 && (
        <div className="filters" role="group" aria-label="Show">
          <button aria-pressed={show === 'all'} onClick={() => setShow('all')}>All {list.length}</button>
          {Object.entries(names).map(([k, name]) => <button key={k} aria-pressed={show === k} onClick={() => setShow(k)}>{name} {list.filter((p) => p.kind === k).length}</button>)}
        </div>
      )}
      {!posts && !problem && <p role="status">Getting your posts…</p>}
      {posts?.length === 0 && <p className="first">Nothing here yet. Write about one thing you worked out this month, the way you’d explain it to a colleague.</p>}
      {posts?.length > 0 && !seen.length && <p className="first">None of these right now.</p>}
      <ul className="posts">
        {seen.map((p) => (
          <li key={p.id}>
            <a href={`/admin/post/${p.id}`} onClick={go} lang={p.lang}><b>{p.title || 'No title yet'}</b><span lang="en">{p.kind === 'live' ? `Live since ${day(p.publish_at)}` : p.kind === 'waiting' ? `Goes live ${new Date(p.publish_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}` : `Draft, changed ${day(p.updated_at)}`}{p.topic && `, ${p.topic}`}, {p.words} words{p.kind === 'live' && <em>{p.views === 1 ? '1 view' : `${p.views} views`}, {p.week} in 7 days{(p.yes > 0 || p.no > 0) && `. Helpful: ${p.yes} yes, ${p.no} no`}</em>}</span></a>
            <i className={`dot ${p.kind}`}>{{ live: 'Live', draft: 'Draft', waiting: 'Scheduled' }[p.kind]}</i>
            {p.kind === 'live' && <a className="small-link" href={`/blog/${p.slug}`} target="_blank" rel="noopener">See it</a>}
            <button className="small-link" onClick={() => setGone(p)}>Delete</button>
          </li>
        ))}
      </ul>
      {posts?.length > 0 && <p className="backup"><button className="button small paper-button" onClick={download} disabled={saving && !saving.includes('.')}>Download a backup</button><span role="status">{saving || 'A zip with every post and picture.'}</span></p>}
      {gone && <Remove post={gone} onClose={() => setGone(null)} onDone={() => { setGone(null); refresh(); }} />}
    </main>
  );
}

function Remove({ post, onClose, onDone }) {
  const box = useRef(null);
  const [problem, setProblem] = useState('');
  useEffect(() => { const d = box.current; d.showModal(); return () => d.close(); }, []);
  async function remove() { try { await call(`posts/${post.id}`, { method: 'DELETE' }); onDone(); } catch (e) { setProblem(e.message); } }
  return (
    <dialog ref={box} onCancel={(e) => { e.preventDefault(); onClose(); }} aria-labelledby="del">
      <h2 id="del">Delete this post?</h2>
      <p>“{post.title || 'No title yet'}” will be gone for good{post.status === 'published' ? ', and its link will stop working' : ''}. To hide it for now, open it and take it off the site instead.</p>
      {problem && <p className="problem" role="alert">{problem}</p>}
      <div className="row-end"><button className="button small paper-button" autoFocus onClick={onClose}>Keep it</button><button className="button small" onClick={remove}>Delete</button></div>
    </dialog>
  );
}
