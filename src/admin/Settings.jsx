import { useEffect, useState } from 'react';
import { call } from './api.js';

export default function Settings({ posts }) {
  const [s, setS] = useState(null);
  const [saved, setSaved] = useState(null);
  const [site, setSite] = useState('');
  const [message, setMessage] = useState('');
  const [problem, setProblem] = useState('');
  useEffect(() => { call('settings').then((d) => { setS(d.settings); setSaved(d.settings); setSite(d.site); }, (e) => setProblem(e.message)); }, []);
  async function submit(e) {
    e.preventDefault();
    setProblem(''); setMessage('');
    try { const d = await call('settings', { method: 'PUT', body: s }); setS(d.settings); setSaved(d.settings); setMessage('Saved. It’s on the site now.'); } catch (x) { setProblem(x.message); }
  }
  const live = posts?.filter((p) => p.status === 'published' && p.publish_at <= Date.now()) ?? [];
  const home = site && new URL(site).hostname === location.hostname;
  const ready = [
    [home, 'The blog is on your own domain', `You’re on ${location.host}. AdSense needs ${site.replace('https://', '')}.`],
    [live.length >= 15, 'There’s enough to read', `${live.length} live now. Google gives no number. 15 to 20 full posts of your own is a sensible time to apply.`],
    [live.length > 0 && live.every((p) => p.words >= 400), 'No very short posts', `${live.filter((p) => p.words < 400).length} live posts have under 400 words. AdSense often turns down very short pages.`],
    [true, 'About, Contact, Privacy and Terms pages', ''],
    [true, 'Menu, topics, search and a sitemap', ''],
    [Boolean(saved?.google), 'Search Console is connected', 'Save the code on this page, then send sitemap.xml there.'],
    [Boolean(saved?.adsense), 'Your AdSense ID is saved', 'You get it when you add the site in AdSense.'],
  ];
  return (
    <main className="wrap plain settings">
      <h1>Settings</h1>
      {!s && !problem && <p role="status">Opening…</p>}
      {problem && <p className="problem" role="alert">{problem}</p>}
      {s && (
        <div className="two">
          <form onSubmit={submit}>
            <label>AdSense ID<input value={s.adsense} placeholder="pub-0000000000000000" onChange={(e) => setS({ ...s, adsense: e.target.value })} /></label>
            <p className="help">Saving this adds Google’s code to the blog pages, your ID to the home page, and makes <a href="/ads.txt" target="_blank" rel="noopener">ads.txt</a>. The privacy page changes to say that ads are shown. The portfolio and the wedding page never show ads.</p>
            <label>Search Console code<input value={s.google} placeholder='<meta name="google-site-verification" …' onChange={(e) => setS({ ...s, google: e.target.value })} /></label>
            <p className="help">In Search Console choose “URL prefix”, then “HTML tag”, and paste the whole tag here.</p>
            <fieldset className="spaced"><legend>Comments under posts</legend>
              <label className="choice"><input type="radio" name="comments" checked={s.comments === 'on'} onChange={() => setS({ ...s, comments: 'on' })} />On</label>
              <label className="choice"><input type="radio" name="comments" checked={s.comments === 'off'} onChange={() => setS({ ...s, comments: 'off' })} />Off</label></fieldset>
            <p className="help">Nothing shows on the site until you allow it on the Readers page.</p>
            <button className="button small">Save</button> <span role="status">{message}</span>
          </form>
          <section className="ready"><h2>Before you apply for AdSense</h2>
            <ul className="checks">{ready.map(([ok, label, help]) => <li key={label} className={ok ? 'ok' : ''}><b>{label}</b>{!ok && <span>{help}</span>}</li>)}</ul>
            <p className="help">Google decides, and it looks for original posts that help someone. Copied or bulk-made posts are a common reason for a no.</p>
          </section>
        </div>
      )}
    </main>
  );
}
