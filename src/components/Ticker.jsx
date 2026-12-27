import { ticker } from '../content.js';

const Row = (p) => <ul {...p}>{ticker.map((t) => <li key={t}>{t}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1v22M2.500 6.500l19 11M21.500 6.500l-19 11" /></svg></li>)}</ul>;

export default function Ticker() {
  return <div className="ticker"><div><Row /><Row aria-hidden="true" /></div></div>;
}
