import { useRef, useState } from 'react';
import { sendPicture } from './api.js';
import { typedSlug } from './slug.js';

const Count = ({ n, from, to }) => <i className={n >= from && n <= to ? 'good' : ''}>{n}</i>;
const cut = (s, n) => (s.length > n ? `${s.slice(0, s.lastIndexOf(' ', n) > n * 0.6 ? s.lastIndexOf(' ', n) : n)} …` : s);

export function Cover({ f, set, onProblem }) {
  const pick = useRef(null);
  const [busy, setBusy] = useState(false);
  async function add(file) {
    if (!file) return;
    setBusy(true);
    try { const p = await sendPicture(file); set({ cover: p.src, cover_w: p.width, cover_h: p.height }); } catch (e) { onProblem(e.message); }
    setBusy(false);
  }
  return (
    <div className="cover-box" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files[0]); }}>
      <input ref={pick} type="file" accept="image/*" hidden onChange={(e) => { add(e.target.files[0]); e.target.value = ''; }} />
      {f.cover ? (
        <>
          <img src={f.cover} width={f.cover_w} height={f.cover_h} alt={f.cover_alt} />
          <div className="pic-words">
            <label className={f.cover_alt.trim() ? '' : 'todo'}>What does the cover show?<input value={f.cover_alt} maxLength={300} onChange={(e) => set({ cover_alt: e.target.value })} /></label>
            <button type="button" onClick={() => pick.current.click()}>{busy ? 'Adding…' : 'Change'}</button>
            <button type="button" onClick={() => set({ cover: '', cover_alt: '', cover_w: 0, cover_h: 0 })}>Remove</button>
          </div>
        </>
      ) : <button type="button" className="cover-add" onClick={() => pick.current.click()} disabled={busy}>{busy ? 'Adding the picture…' : 'Add a cover picture'}</button>}
    </div>
  );
}

export default function Panel({ f, set, r, list, topics, series, live, site }) {
  const google = f.seo_title.trim() || f.title.trim();
  const left = list.filter((c) => !c.ok).length;
  return (
    <aside className="panel">
      <section>
        <h2>Details</h2>
        <label>Topic<input value={f.topic} maxLength={50} list="topics" placeholder="X++, Integrations…" onChange={(e) => set({ topic: e.target.value })} /></label>
        <datalist id="topics">{topics.map((t) => <option key={t} value={t} />)}</datalist>
        <fieldset><legend>Language</legend>
          <label className="choice"><input type="radio" name="lang" checked={f.lang === 'en'} onChange={() => set({ lang: 'en' })} />English</label>
          <label className="choice"><input type="radio" name="lang" checked={f.lang === 'hi'} onChange={() => set({ lang: 'hi' })} />हिन्दी</label>
        </fieldset>
        <label>Link<span className="with-start"><span>/blog/</span><input value={f.slug} onChange={(e) => set({ slug: typedSlug(e.target.value), autoSlug: false })} onBlur={() => set({ slug: f.slug.replace(/-+$/, '') })} spellCheck="false" /></span></label>
        <div className="pair"><label>Series, if it’s one of several<input value={f.series} maxLength={60} list="series" placeholder="X++ from zero" onChange={(e) => set({ series: e.target.value })} /></label>
          {f.series.trim() && <label>Part<input type="number" min="1" max="99" value={f.part || ''} onChange={(e) => set({ part: Number(e.target.value) || 0 })} /></label>}</div>
        <datalist id="series">{series.map((x) => <option key={x} value={x} />)}</datalist>
        {live && <p className="help">If you change the link of a live post, the old one keeps working.</p>}
      </section>

      <section>
        <h2>On Google</h2>
        <div className="google" aria-label="How it can look on Google"><small>{site.replace('https://', '')} › blog</small><b>{cut(`${google || 'Your title'} | Munna Kumar`, 62)}</b><p>{cut(f.description.trim() || 'Your short description shows here.', 158)}</p></div>
        <label>Main phrase<input value={f.focus} maxLength={100} placeholder="d365 display method slow" onChange={(e) => set({ focus: e.target.value })} /></label>
        <label><span>Short description <Count n={f.description.trim().length} from={70} to={160} /></span><textarea rows={4} value={f.description} maxLength={400} onChange={(e) => set({ description: e.target.value })} /></label>
        <label><span>Title for Google, if different <Count n={google.length} from={25} to={65} /></span><input value={f.seo_title} maxLength={200} placeholder={f.title} onChange={(e) => set({ seo_title: e.target.value })} /></label>
      </section>

      <section>
        <h2>{left ? `${left} to look at` : 'Ready to go'}</h2>
        <ul className="checks">{list.map((c) => <li key={c.label} className={c.ok ? 'ok' : ''}><b>{c.label}</b>{!c.ok && <span>{c.help}</span>}</li>)}</ul>
        <p className="help">{r.words} words, {r.minutes} min to read</p>
      </section>
    </aside>
  );
}
