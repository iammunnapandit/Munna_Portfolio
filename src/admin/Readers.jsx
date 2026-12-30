import { useCallback, useEffect, useState } from 'react';
import { call } from './api.js';

const day = (ms) => new Date(ms).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export default function Readers({ posts, refresh }) {
  const [d, setD] = useState(null);
  const [problem, setProblem] = useState('');
  const load = useCallback(() => call('comments').then((x) => { setD(x); setProblem(''); }, (e) => setProblem(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const after = () => { load(); refresh(); };
  return (
    <main className="wrap plain">
      <h1>Readers</h1>
      {problem && <p className="problem" role="alert">{problem}</p>}
      {!d && !problem && <p role="status">Opening…</p>}
      {d && (
        <>
          <h2 className="part-head">Comments</h2>
          {!d.comments.length && <p className="first">No comments yet. New ones wait here until you allow them.</p>}
          <ul className="talks">{d.comments.map((c) => <Comment key={c.id} c={c} after={after} />)}</ul>
          <Blessings list={d.blessings ?? []} after={after} />
          <h2 className="part-head">New posts by email</h2>
          {d.mail ? <Send posts={posts} subs={d.subs} /> : <p className="first">Not switched on. Readers don’t see a subscribe box until a sending service is set up. The README says how.</p>}
        </>
      )}
    </main>
  );
}

function Comment({ c, after }) {
  const [reply, setReply] = useState(c.reply);
  const [problem, setProblem] = useState('');
  const [sure, setSure] = useState(false);
  const shown = c.status === 'shown';
  async function put(status) { try { await call(`comments/${c.id}`, { method: 'PUT', body: { status, reply } }); setProblem(''); after(); } catch (e) { setProblem(e.message); } }
  async function remove() { if (!sure) { setSure(true); return; } try { await call(`comments/${c.id}`, { method: 'DELETE' }); after(); } catch (e) { setProblem(e.message); } }
  return (
    <li>
      <p className="talk-top"><b>{c.name}</b> <span>{day(c.created_at)}, on <a href={`/blog/${c.slug}#comments`} target="_blank" rel="noopener">{c.title}</a></span><i className={`dot ${shown ? 'live' : 'waiting'}`}>{shown ? 'On the site' : 'Waiting'}</i></p>
      <p className="talk-words">{c.text}</p>
      <label>Your answer, if you want<textarea rows={2} maxLength={2000} value={reply} onChange={(e) => setReply(e.target.value)} /></label>
      {problem && <p className="problem" role="alert">{problem}</p>}
      <div className="talk-do">
        {(!shown || reply !== c.reply) && <button className="button small" onClick={() => put('shown')}>{shown ? 'Save answer' : 'Allow'}</button>}
        {shown && <button className="button small paper-button" onClick={() => put('waiting')}>Hide</button>}
        <button className="small-link" onClick={remove} onBlur={() => setSure(false)}>{sure ? 'Press again to delete' : 'Delete'}</button>
      </div>
    </li>
  );
}

// What guests write on the wedding page.
function Blessings({ list, after }) {
  const [problem, setProblem] = useState('');
  const [sure, setSure] = useState(0);
  const waiting = list.filter((b) => b.status === 'waiting');
  async function act(path, options) { try { await call(`blessings/${path}`, options); setProblem(''); setSure(0); after(); } catch (e) { setProblem(e.message); } }
  return (
    <>
      <div className="page-head part-head"><h2>Wedding blessings</h2>
        {waiting.length > 1 && <button className="button small" onClick={() => act('all', { method: 'PUT', body: { last: Math.max(...waiting.map((b) => b.id)) } })}>Allow all {waiting.length}</button>}</div>
      {problem && <p className="problem" role="alert">{problem}</p>}
      {!list.length && <p className="first">No blessings yet. What guests write on <a href="/wedding#blessings" target="_blank" rel="noopener">the wedding page</a> waits here first.</p>}
      <ul className="talks">{list.map((b) => {
        const shown = b.status === 'shown';
        return (
          <li key={b.id}>
            <p className="talk-top"><b>{b.name}</b> <span>{day(b.created_at)}</span><i className={`dot ${shown ? 'live' : 'waiting'}`}>{shown ? 'On the page' : 'Waiting'}</i></p>
            <p className="talk-words">{b.text}</p>
            <div className="talk-do">
              <button className={`button small${shown ? ' paper-button' : ''}`} onClick={() => act(b.id, { method: 'PUT', body: { status: shown ? 'waiting' : 'shown' } })}>{shown ? 'Hide' : 'Allow'}</button>
              <button className="small-link" onClick={() => (sure === b.id ? act(b.id, { method: 'DELETE' }) : setSure(b.id))} onBlur={() => setSure(0)}>{sure === b.id ? 'Press again to delete' : 'Delete'}</button>
            </div>
          </li>
        );
      })}</ul>
    </>
  );
}

function Send({ posts, subs }) {
  const live = posts?.filter((p) => p.status === 'published' && p.publish_at <= Date.now()).sort((a, b) => b.publish_at - a.publish_at) ?? [];
  const [id, setId] = useState('');
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  async function send() {
    if (!sure) { setSure(true); return; }
    setBusy(true); setSure(false);
    try {
      const r = await call('mail', { method: 'POST', body: { id: Number(id || live[0].id) } });
      setNote(r.problem ?? (r.sent ? `Sent to ${r.sent}.${r.left ? ` ${r.left} still to go. Press it again tomorrow.` : ''}` : 'Everyone already has this one.'));
    } catch (e) { setNote(e.message); }
    setBusy(false);
  }
  return (
    <div className="send">
      <p>{subs === 1 ? '1 person gets' : `${subs} people get`} your emails.</p>
      {subs > 0 && live.length > 0 && <><label>Post<select value={id || live[0].id} onChange={(e) => { setId(e.target.value); setSure(false); setNote(''); }}>{live.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
        <button className="button small" onClick={send} disabled={busy}>{busy ? 'Sending…' : sure ? 'Yes, send it now' : 'Email this post'}</button></>}
      <p role="status">{note}</p>
    </div>
  );
}
