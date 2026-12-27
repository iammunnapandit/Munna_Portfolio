import { memo, useEffect, useRef } from 'react';

// The backend puts the three newest blog posts here while it sends the page, so React must leave the inside alone.
const spot = { __html: '<!--latest-->' };

export default memo(function LatestPosts() {
  const box = useRef(null);
  useEffect(() => {
    if (import.meta.env.DEV) fetch('/api/latest').then((r) => (r.ok ? r.text() : '')).then((html) => { if (box.current) box.current.innerHTML = html; }).catch(() => {});
  }, []);
  return <section className="latest" aria-label="Latest blog posts" ref={box} dangerouslySetInnerHTML={spot} suppressHydrationWarning />;
});
