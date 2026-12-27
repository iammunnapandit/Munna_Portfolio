import { useState } from 'react';

// Shows the YouTube picture first. The player itself loads only when someone presses play.
export default function Video({ id, title }) {
  const [on, setOn] = useState(false);
  return (
    <div className="video">
      <i className="tape" />
      {on
        ? <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        : (
          <button onClick={() => setOn(true)} aria-label={`Play video: ${title}`}>
            <img src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`} width="1280" height="720" alt="" loading="lazy" />
            <span className="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>
          </button>
        )}
    </div>
  );
}
