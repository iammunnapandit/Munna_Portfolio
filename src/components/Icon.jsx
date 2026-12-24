import react from '../icons/react.svg?raw';
import next from '../icons/nextdotjs.svg?raw';
import node from '../icons/nodedotjs.svg?raw';
import mongo from '../icons/mongodb.svg?raw';
import python from '../icons/python.svg?raw';
import js from '../icons/javascript.svg?raw';
import git from '../icons/git.svg?raw';
import github from '../icons/github.svg?raw';
import tailwind from '../icons/tailwindcss.svg?raw';

const logos = { React: react, 'Next.js': next, 'Node.js': node, MongoDB: mongo, Python: python, JavaScript: js, Git: git, GitHub: github, 'Tailwind CSS': tailwind };
const path = (svg) => svg.match(/<path d="([^"]+)"/)[1];

export const hasLogo = (name) => name in logos;
export function Logo({ name, label }) {
  return <svg className="logo" viewBox="0 0 24 24" role={label ? 'img' : undefined} aria-label={label ? name : undefined} aria-hidden={label ? undefined : true}><path d={path(logos[name])} fill="currentColor" /></svg>;
}

const lines = {
  erp: 'M4 5h16v4H4zM4 13h7v6H4zM15 13h5v6h-5z',
  link: 'M9 15l6-6M10.500 6.500l1.800-1.800a4.500 4.500 0 0 1 6.400 6.400l-1.800 1.800M13.500 17.500l-1.800 1.800a4.500 4.500 0 0 1-6.400-6.400l1.800-1.800',
  web: 'M3 5h18v14H3zM3 9.500h18M9 13.200l-2 1.800 2 1.800M13.500 13.200l2 1.800-2 1.800',
  cloud: 'M7 18.500a4.500 4.500 0 0 1-.6-8.960A6 6 0 0 1 18 11a3.800 3.800 0 0 1-.5 7.500z',
  shield: 'M12 3l7.500 2.800v5.700c0 4.600-3.200 7.900-7.500 9.500-4.300-1.600-7.500-4.900-7.500-9.500V5.800zM8.700 12l2.400 2.400 4.300-4.700',
  out: 'M7 17L17 7M9 7h8v8',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
};
export const Line = ({ name }) => <svg className="line" viewBox="0 0 24 24" aria-hidden="true"><path d={lines[name]} /></svg>;

export const Tools = ({ list }) => (
  <ul className="tools">{list.map((t) => <li key={t}>{hasLogo(t) && <Logo name={t} />}{t}</li>)}</ul>
);
