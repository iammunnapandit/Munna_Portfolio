// Small drawings, all in one hand: thick ink line, flat colour.
const Art = ({ box = '0 0 120 120', className = '', children }) => (
  <svg className={`art ${className}`} viewBox={box} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

export const Invoice = (p) => (
  <Art {...p}>
    <path d="M27 14 91 11l4 92-10-7-10 9-11-8-10 9-11-8-11 9z" fill="#fff" />
    <path d="M42 29h26M43 41h17" />
    <path d="M42 58h38M43 70h37M43 82h22" stroke="#2b59ff" />
    <circle cx="84" cy="36" r="17" fill="#ff6b47" />
    <path d="M78 29h13M78 35h13M79 29c9 0 9 11 0 11l9 9" strokeWidth="3.2" />
  </Art>
);
export const Plug = (p) => (
  <Art {...p}>
    <path d="M8 88c14 14 26 2 26-12" />
    <path d="m24 58 24-24 26 26-24 24c-7 7-18 7-26 0s-7-19 0-26z" fill="#2b59ff" />
    <path d="m57 34 10-10M73 50l10-10" strokeWidth="6" />
    <path d="M94 20v-9M103 27l8-6M104 38h10" stroke="#ff6b47" />
    <path d="M36 62c-3 4-3 8 0 12" stroke="#fff" />
  </Art>
);
export const Browser = (p) => (
  <Art {...p}>
    <path d="m12 27 94-6 4 72-94 6z" fill="#fff" />
    <path d="m12 27 94-6 1 19-94 6z" fill="#ff6b47" />
    <path d="M24 35h.1M35 34h.1M46 33.500h.1" strokeWidth="6" />
    <path d="m44 60-13 12 14 10M80 57l14 10-13 12M67 56l-9 28" />
  </Art>
);
export const Cloud = (p) => (
  <Art {...p}>
    <path d="M32 84c-24 0-27-32-4-34 1-26 38-32 47-9 26-5 38 41 8 43z" fill="#fff" />
    <path d="M58 106V62M45 74l13-13 13 13" stroke="#2b59ff" strokeWidth="6" />
  </Art>
);
export const Bowl = (p) => (
  <Art {...p}>
    <path d="M44 41c-5-7 5-11 0-19M61 39c-5-7 5-11 0-19M78 41c-5-7 5-11 0-19" />
    <path d="M14 56c2 32 20 46 46 46s44-14 46-46z" fill="#ffc629" />
    <path d="M9 56h102" strokeWidth="6" />
    <path d="M28 74c10 6 18-6 28 0s18-6 28 0" stroke="#fff" />
  </Art>
);
export const Ring = (p) => (
  <Art {...p}>
    <circle cx="60" cy="76" r="31" fill="#ffc629" /><circle cx="60" cy="76" r="20" fill="var(--card)" />
    <path d="M42 17h36l11 14-29 27-29-27z" fill="#a9d3ff" />
    <path d="M31 31h58M50 31l10 27 10-27M42 17l8 14M78 17l-8 14" strokeWidth="3" />
    <path d="M100 48v12M94 54h12" stroke="#ff6b47" />
  </Art>
);
export const Popcorn = (p) => (
  <Art {...p}>
    <path d="M27 48c-13-6-6-22 6-18 2-15 21-17 26-6 8-11 26-5 25 8 14-1 17 14 6 17z" fill="#fff" />
    <path d="m26 47 9 60h50l9-60z" fill="#ff6b47" />
    <path d="m44 47 5 60h22l5-60z" fill="#fff" />
  </Art>
);
export const Chai = (p) => (
  <Art {...p}>
    <path d="M46 29c-6-8 6-12 0-21M66 29c-6-8 6-12 0-21" />
    <path d="m26 38 9 68c0 5 40 5 41 0l9-68z" fill="#fff" />
    <path d="m29 56 6 48c0 6 40 6 41 0l6-48c-15 6-38-6-53 0z" fill="#d98a45" />
    <path d="M45 66l4 34M66 66l-3 34" strokeWidth="3" />
  </Art>
);
export const Database = (p) => (
  <Art {...p}>
    <path d="M20 29v62c0 20 80 20 80 0V29" fill="#9be4bd" />
    <ellipse cx="60" cy="29" rx="40" ry="16" fill="#fff" />
    <path d="M20 50c0 20 80 20 80 0M20 71c0 20 80 20 80 0" />
    <path d="M34 60h.1M34 81h.1M34 101h.1" strokeWidth="7" />
  </Art>
);
export const Burst = (p) => (
  <Art {...p}><path d="m60 8 9 32 27-20-15 30 32 5-31 12 20 28-31-15-4 33-13-31-26 21 12-32-33-1 28-17-22-26 33 10z" fill="#ffc629" /></Art>
);
export const Pointer = (p) => (
  <Art {...p}><path d="M28 14 95 61l-32 6 18 34-17 8-17-34-23 23z" fill="#fff" /></Art>
);
export const Arrow = (p) => (
  <Art box="0 0 90 60" {...p}><path d="M6 14c30-14 62 0 66 32M56 36l17 13 9-19" /></Art>
);

export const art = { Invoice, Plug, Browser, Cloud, Bowl, Ring, Popcorn };

// A torn paper edge that sits on top of a coloured section.
const tear = (seed, lift) => {
  let r = seed, d = 'M0 40V';
  const next = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let x = 0, y = 18; x <= 1440; x += 8 + next() * 15) { y = Math.max(5, Math.min(30, y + (next() - 0.5) * 11)); d += `${x ? 'L' + x.toFixed(0) + ' ' : ''}${(y - lift).toFixed(1)}`; }
  return `${d}L1440 14V40z`;
};
export const Torn = ({ seed = 7 }) => (
  <svg className="torn" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true">
    <path d={tear(seed, 6)} className="torn-back" /><path d={tear(seed, 0)} fill="currentColor" />
  </svg>
);
export const Tick = () => <svg className="tick" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m3 13 6 7L21 4" pathLength="1" /></svg>;
