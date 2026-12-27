import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { call, shareImage } from './api.js';
import { checks, missing } from './checks.js';
import Editor from './Editor.jsx';
import Panel, { Cover } from './Panel.jsx';
import { render } from './render.js';
import { slugify } from './slug.js';

const empty = { title: '', description: '', seo_title: '', focus: '', lang: 'en', topic: '', slug: '', autoSlug: true, cover: '', cover_alt: '', cover_w: 0, cover_h: 0, share_image: '', doc: null, status: 'draft', publish_at: null };
const keep = (key, value) => { try { if (value) localStorage.setItem(key, JSON.stringify(value)); else localStorage.removeItem(key); } catch { /* full or private window */ } };
const kept = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const clock = (ms) => new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const when = (ms) => new Date(ms).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const forInput = (ms) => { const d = new Date(ms); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
const fromRow = (p) => ({ ...empty, ...p, doc: p.doc ? JSON.parse(p.doc) : null, autoSlug: p.status === 'draft' && (/^post-[a-z0-9]{5}$/.test(p.slug) || p.slug.replace(/-\d+$/, '') === slugify(p.title)) });

// Loads the post first, so that the editor always starts with the right words.
export default function Write({ id, posts, site, go, refresh }) {
  const [start, setStart] = useState(() => {
    if (id) return null;
    const saved = kept('post-new'); // a new post that never reached the server
    return { f: saved ? { ...empty, ...saved.f } : { ...empty, slug: `post-${Math.random().toString(36).slice(2, 7).padEnd(5, 'x')}` }, id: null, version: 0, back: Boolean(saved) };
  });
  const [problem, setProblem] = useState('');
  useEffect(() => {
    if (!id) return;
    call(`posts/${id}`).then(({ post }) => {
      const f = fromRow(post);
      const saved = kept(`post-${id}`);
      const back = saved?.version === post.version;
      if (saved && !back) keep(`post-${id}`, null);
      setStart({ f: back ? { ...f, ...saved.f } : f, id: post.id, version: post.version, updated: post.updated_at, back });
    }, (e) => setProblem(e.message));
  }, [id]);
  if (problem) return <main className="wrap plain"><p className="problem">{problem}</p><p><a href="/admin" onClick={go}>Back to your posts</a></p></main>;
  if (!start) return <main className="wrap plain"><p role="status">Opening the post…</p></main>;
  return <Desk key={start.id ?? 'new'} start={start} posts={posts} site={site} go={go} refresh={refresh} />;
}

function Desk({ start, posts, site, go, refresh }) {
  const [f, setF] = useState(start.f);
  const [state, setState] = useState(start.back ? 'changed' : 'saved'); // saved, changed, saving
  const [savedAt, setSavedAt] = useState(start.updated ?? 0);
  const [problem, setProblem] = useState(''); // saving went wrong
  const [hint, setHint] = useState(''); // a picture or a link went wrong
  const [note, setNote] = useState(start.back ? 'Changes you hadn’t saved last time are back.' : '');
  const [dialog, setDialog] = useState(false);
  const [done, setDone] = useState(null);
  const now = useRef({ f: start.f, id: start.id, version: start.version, edits: 0 });
  const queue = useRef(Promise.resolve());
  const timer = useRef(0);
  const [settled, setSettled] = useState(start.f);
  const live = f.status === 'published';

  // Checking and counting wait for a short pause in the typing.
  useEffect(() => { const t = setTimeout(() => setSettled(f), 350); return () => clearTimeout(t); }, [f]);
  const r = useMemo(() => render(settled.doc ?? { type: 'doc' }, { lang: settled.lang }), [settled.doc, settled.lang]);
  const list = useMemo(() => checks(settled, r), [settled, r]);
  const topics = useMemo(() => [...new Set(posts.map((p) => p.topic).filter(Boolean))], [posts]);

  const save = useCallback((more = {}) => {
    clearTimeout(timer.current);
    const work = async () => {
      const n = now.current;
      const edits = n.edits;
      const x = { ...n.f, ...more };
      const out = render(x.doc ?? { type: 'doc' }, { lang: x.lang });
      const topic = x.topic.trim();
      const body = { ...x, topic, topic_slug: topic ? slugify(topic, 40) || 'topic-1' : '', doc: x.doc ? JSON.stringify(x.doc) : '', html: out.html, toc: out.toc, text: out.text, words: out.words, minutes: out.minutes, slug: x.slug.replace(/-+$/, ''), auto_slug: x.autoSlug, version: n.version };
      setState('saving');
      try {
        const { post } = await call(n.id ? `posts/${n.id}` : 'posts', { method: n.id ? 'PUT' : 'POST', body });
        const first = !n.id;
        if (first) keep('post-new', null);
        n.id = post.id; n.version = post.version;
        const back = { status: post.status, publish_at: post.publish_at, share_image: post.share_image, ...(n.f.slug === x.slug ? { slug: post.slug } : {}) };
        n.f = { ...n.f, ...back };
        setF((old) => ({ ...old, ...back }));
        if (first) history.replaceState(null, '', `/admin/post/${post.id}`);
        const fresh = n.edits === edits;
        setState(fresh ? 'saved' : 'changed');
        if (fresh) keep(`post-${post.id}`, null);
        setSavedAt(post.updated_at); setProblem('');
        refresh();
        return post;
      } catch (e) {
        setState('changed'); setProblem(e.message);
        throw e;
      }
    };
    const next = queue.current.catch(() => {}).then(work);
    queue.current = next;
    return next;
  }, [refresh]);

  const set = useCallback((patch) => {
    const n = now.current;
    const f2 = { ...n.f, ...patch };
    if (f2.autoSlug && f2.status === 'draft' && 'title' in patch) f2.slug = slugify(f2.title) || n.f.slug;
    n.f = f2; n.edits++;
    setF(f2); setState('changed'); setNote('');
    keep(`post-${n.id ?? 'new'}`, { version: n.version, f: f2 });
    clearTimeout(timer.current);
    if (f2.status === 'draft') timer.current = setTimeout(() => save().catch(() => {}), 1200);
  }, [save]);
  const onDoc = useCallback((doc) => set({ doc }), [set]);

  useEffect(() => {
    const leave = (e) => { if (state !== 'saved') e.preventDefault(); };
    const keys = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); if (now.current.f.status === 'draft') save().catch(() => {}); } };
    addEventListener('beforeunload', leave); addEventListener('keydown', keys);
    return () => { removeEventListener('beforeunload', leave); removeEventListener('keydown', keys); };
  }, [state, save]);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function back(e) {
    e.preventDefault();
    if (state !== 'saved' && f.status === 'draft') { try { await save(); } catch { return; } }
    go('/admin');
  }

  async function publish(at) {
    const x = now.current.f;
    const share_image = await shareImage({ title: x.title.trim(), topic: x.topic.trim(), cover: x.cover, lang: x.lang });
    const post = await save({ status: 'published', publish_at: at, share_image, autoSlug: false });
    setDialog(false);
    setDone({ ...post, waiting: post.publish_at > Date.now() });
  }
  async function takeDown() { try { await save({ status: 'draft' }); setDialog(false); setNote('The post is off the site and back in your drafts.'); } catch { /* shown above */ } }

  const waiting = live && f.publish_at > Date.now();
  const status = state === 'saving' ? 'Saving…' : live ? (state === 'changed' ? 'Your changes aren’t on the site yet' : waiting ? `Goes live ${when(f.publish_at)}` : 'Live')
    : state === 'changed' ? 'Not saved yet' : savedAt ? `Draft, saved ${clock(savedAt)}` : 'New draft';
  return (
    <>
      <div className="desk-bar">
        <div className="wrap">
          <a className="back" href="/admin" onClick={back}>All posts</a>
          <span className={`status ${state}`} role="status">{status}</span>
          {now.current.id && <a className="button small paper-button" href={`/blog/${f.slug}${live && !waiting ? '' : '?preview'}`} target="_blank" rel="noopener">{live && !waiting ? 'See it' : 'Preview'}</a>}
          <button className="button small" onClick={() => setDialog(true)}>{live ? 'Update' : 'Publish'}</button>
        </div>
      </div>
      <main className="wrap write">
        <h1 className="hidden">Write a post</h1>
        <div className="sheet">
          {problem && <p className="problem" role="alert">{problem}</p>}
          {hint && <p className="problem" role="alert">{hint}<button onClick={() => setHint('')}>Close</button></p>}
          {note && <p className="note-line" role="status">{note}</p>}
          <textarea className="write-title" lang={f.lang} rows={1} aria-label="Title" placeholder="Title" value={f.title} maxLength={200} onChange={(e) => set({ title: e.target.value.replace(/\n/g, ' ') })} />
          <Cover f={f} set={set} onProblem={setHint} />
          <Editor doc={start.f.doc} lang={f.lang} posts={posts.filter((p) => p.status === 'published' && p.id !== now.current.id)} onChange={onDoc} onProblem={setHint} />
        </div>
        <Panel f={f} set={set} r={r} list={list} topics={topics} live={live} site={site} />
      </main>
      {dialog && <Publish f={f} r={render(f.doc ?? { type: 'doc' })} list={checks(f, r)} live={live} waiting={waiting} onClose={() => setDialog(false)} publish={publish} takeDown={takeDown} />}
      {done && <Done post={done} site={site} onClose={() => setDone(null)} />}
    </>
  );
}

function useDialog(onClose) {
  const box = useRef(null);
  useEffect(() => { const d = box.current; d.showModal(); return () => d.close(); }, []);
  return { ref: box, onCancel: (e) => { e.preventDefault(); onClose(); }, onClick: (e) => e.target === box.current && onClose() };
}

function Publish({ f, r, list, live, waiting, onClose, publish, takeDown }) {
  const box = useDialog(onClose);
  const [later, setLater] = useState(waiting);
  const [at, setAt] = useState(() => forInput(waiting ? f.publish_at : Math.ceil((Date.now() + 36e5) / 36e5) * 36e5));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const need = missing(f, r);
  const todo = list.filter((c) => !c.ok);
  async function submit(e) {
    e.preventDefault();
    const time = new Date(at).getTime();
    if (later && !(time > Date.now())) { setProblem('Choose a time that hasn’t passed.'); return; }
    setBusy(true); setProblem('');
    try { await publish(live && !waiting ? f.publish_at : later ? time : Date.now()); } catch (x) { setProblem(x.message); setBusy(false); }
  }
  return (
    <dialog {...box} aria-labelledby="pub">
      <form onSubmit={submit}>
        <h2 id="pub">{live && !waiting ? 'Update the post' : 'Publish'}</h2>
        {need.length > 0 ? <p>First it needs {new Intl.ListFormat('en').format(need)}.</p> : (
          <>
            {!(live && !waiting) && (
              <fieldset><legend>When?</legend>
                <label className="choice"><input type="radio" name="when" checked={!later} onChange={() => setLater(false)} />Now</label>
                <label className="choice"><input type="radio" name="when" checked={later} onChange={() => setLater(true)} />Later</label>
                {later && <input type="datetime-local" aria-label="Day and time" value={at} onChange={(e) => setAt(e.target.value)} required />}
              </fieldset>
            )}
            {todo.length > 0 && <div className="todo-list"><p>You can publish as it is. These would make it easier to find:</p><ul>{todo.slice(0, 5).map((c) => <li key={c.label}>{c.label}. <span>{c.help}</span></li>)}</ul></div>}
          </>
        )}
        {problem && <p className="problem" role="alert">{problem}</p>}
        <div className="row-end">
          {live && <button type="button" className="quiet" onClick={takeDown} disabled={busy}>Take it off the site</button>}
          <button type="button" className="button small paper-button" onClick={onClose}>{need.length ? 'Close' : 'Cancel'}</button>
          {!need.length && <button className="button small" disabled={busy}>{busy ? 'One moment…' : live && !waiting ? 'Update' : later ? 'Schedule' : 'Publish'}</button>}
        </div>
      </form>
    </dialog>
  );
}

function Done({ post, site, onClose }) {
  const box = useDialog(onClose);
  const address = `${site}/blog/${post.slug}`;
  const [copied, setCopied] = useState(false);
  return (
    <dialog {...box} aria-labelledby="done">
      <h2 id="done">{post.waiting ? 'It’s scheduled' : 'It’s on your blog'}</h2>
      {post.waiting ? <p>It goes live by itself on {when(post.publish_at)}. You don’t need to be here.</p> : <p>This is the picture people see when you share it.</p>}
      {post.share_image && <img className="share-pic" src={post.share_image} width="1200" height="630" alt="Picture shown when the post is shared" />}
      <div className="row-end">
        <button className="button small paper-button" onClick={onClose}>Close</button>
        {!post.waiting && <><button className="button small paper-button" onClick={async () => { try { await navigator.clipboard.writeText(address); setCopied(true); } catch { /* not allowed */ } }}>{copied ? 'Copied' : 'Copy link'}</button>
          <a className="button small" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(address)}`} target="_blank" rel="noopener">Share on LinkedIn</a></>}
      </div>
    </dialog>
  );
}
