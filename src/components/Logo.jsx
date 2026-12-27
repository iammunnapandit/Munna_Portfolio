// Shows src/logos/<file>.png (or .svg, .webp, .jpg). Without the file, the name is written instead.
const files = import.meta.glob('../logos/*.{svg,png,webp,jpg,jpeg,SVG,PNG,WEBP,JPG,JPEG}', { eager: true, query: '?url', import: 'default' });
const found = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().split('.')[0].toLowerCase(), url]));

export default function Logo({ name, file }) {
  return found[file] ? <img className="brand-logo" src={found[file]} alt={name} /> : <span className="brand-name">{name}</span>;
}
