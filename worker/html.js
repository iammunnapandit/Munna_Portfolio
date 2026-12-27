// Small template helper: everything put into h`...` is escaped unless it came from h or raw.
const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => map[c]);
export const raw = (s) => ({ html: String(s ?? '') });
const show = (v) => (v === null || v === undefined || v === false ? '' : Array.isArray(v) ? v.map(show).join('') : typeof v === 'object' && 'html' in v ? v.html : esc(v));
export const h = (parts, ...values) => raw(parts.reduce((out, p, i) => out + p + (i < values.length ? show(values[i]) : ''), ''));

// Safe to put inside <script type="application/ld+json">.
export const jsonld = (data) => raw(`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`);
