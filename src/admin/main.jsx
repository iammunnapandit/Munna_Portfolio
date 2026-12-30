import { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './admin.css';
import { call } from './api.js';
import Posts from './Posts.jsx';
import Readers from './Readers.jsx';
import Settings from './Settings.jsx';
import Write from './Write.jsx';

const read = () => location.pathname.replace(/\/+$/, '');

function App() {
  const [path, setPath] = useState(read);
  const [posts, setPosts] = useState(null);
  const [site, setSite] = useState('https://www.munnakumar.in');
  const [problem, setProblem] = useState('');
  const [waiting, setWaiting] = useState(0);
  const refresh = useCallback(() => call('posts').then((d) => { setPosts(d.posts); setWaiting(d.waiting); setProblem(''); }, (e) => setProblem(e.message)), []);
  useEffect(() => {
    refresh();
    call('settings').then((d) => setSite(d.site), () => {});
    const pop = () => setPath(read());
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, [refresh]);
  // Works as a click handler on a link and as a plain function.
  const go = useCallback((to) => {
    if (to?.preventDefault) {
      if (to.ctrlKey || to.metaKey || to.shiftKey) return;
      to.preventDefault();
      to = to.currentTarget.getAttribute('href');
    }
    history.pushState(null, '', to);
    setPath(read());
    scrollTo(0, 0);
  }, []);
  const id = path.match(/^\/admin\/post\/(\d+)$/)?.[1];
  const writing = id || path === '/admin/new';
  return (
    <>
      <header className="top"><div className="wrap">
        <a className="logo" href="/" aria-label="Go to the website">MK</a>
        {!writing && <nav className="desk-nav" aria-label="Main"><a href="/admin" onClick={go} aria-current={path === '/admin' ? 'page' : undefined}>Posts</a><a href="/admin/readers" onClick={go} aria-current={path === '/admin/readers' ? 'page' : undefined}>Readers{waiting > 0 && ` (${waiting})`}</a><a href="/admin/settings" onClick={go} aria-current={path === '/admin/settings' ? 'page' : undefined}>Settings</a><a href="/blog" target="_blank" rel="noopener">See the blog</a></nav>}
        {!writing && <form method="post" action="/auth/logout"><button className="quiet">Sign out</button></form>}
      </div></header>
      {writing ? <Write key={id ?? 'new'} id={id} posts={posts ?? []} site={site} go={go} refresh={refresh} />
        : path === '/admin/readers' ? <Readers posts={posts} refresh={refresh} /> : path === '/admin/settings' ? <Settings posts={posts} /> : <Posts posts={posts} problem={problem} go={go} refresh={refresh} />}
    </>
  );
}
createRoot(document.getElementById('desk')).render(<App />);
