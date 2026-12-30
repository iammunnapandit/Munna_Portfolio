// Builds an OData link for Dynamics 365 Finance & Operations. No page code here, so it can be tested on its own.
const name = (s) => s.trim();
const quote = (s) => `'${s.replaceAll("'", "''")}'`;

function value(r) {
  const v = r.value.trim();
  if (r.kind === 'number') return /^-?\d+(\.\d+)?$/.test(v) ? v : null;
  if (r.kind === 'date') return /^\d{4}-\d\d-\d\d$/.test(v) ? `${v}T00:00:00Z` : null;
  if (r.kind === 'yesno') return `Microsoft.Dynamics.DataEntities.NoYes'${v === 'No' ? 'No' : 'Yes'}'`;
  if (r.kind === 'enum') return /^\w+$/.test(r.type.trim()) && /^\w+$/.test(v) ? `Microsoft.Dynamics.DataEntities.${r.type.trim()}'${v}'` : null;
  return r.op === 'contains' ? quote(`*${v}*`) : quote(v);
}
const encode = (s) => encodeURIComponent(s).replaceAll('%2C', ',').replaceAll('%3A', ':').replaceAll('%2F', '/');

export function build({ root, entity, fields = '', rules = [], join = 'and', order = '', desc = false, top = '', skip = '', company = '', all = false, count = false }) {
  const notes = [];
  let start = root.trim().replace(/[?#].*$/, '').replace(/\/+$/, '').replace(/\/data(\/.*)?$/i, '');
  if (!start) start = 'https://your-environment.operations.dynamics.com';
  else if (!/^https?:\/\//i.test(start)) start = `https://${start}`;
  const set = name(entity).replace(/^\/+|\/+$/g, '');
  if (!set) notes.push('Type the name of a data entity first, such as CustomersV3.');
  else if (!/^\w+$/.test(set)) notes.push('An entity name has only letters, numbers and _. Use the public collection name, such as CustomersV3.');

  const tests = [];
  for (const r of rules) {
    if (!name(r.field)) continue;
    const v = value(r);
    if (v === null || (r.kind === 'text' && r.op === 'contains' && !r.value.trim())) { notes.push({ number: `${name(r.field)} needs a number, such as 100 or 99.5.`, date: `Choose a date for ${name(r.field)}.`, enum: `${name(r.field)} needs the enum name and one of its values.`, text: `Type the words to look for in ${name(r.field)}.` }[r.kind]); continue; }
    const choice = r.kind === 'yesno' || r.kind === 'enum';
    tests.push(`${name(r.field)} ${r.op === 'contains' ? 'eq' : choice && r.op !== 'ne' ? 'eq' : r.op} ${v}`);
  }
  let filter = tests.join(` ${join} `);
  const co = company.trim();
  // With "or", the company has to stay outside the other rules.
  if (co) filter = filter ? `dataAreaId eq ${quote(co)} and ${join === 'or' && tests.length > 1 ? `(${filter})` : filter}` : `dataAreaId eq ${quote(co)}`;

  const parts = [];
  if (co || all) parts.push(['cross-company', 'true']);
  if (filter) parts.push(['$filter', filter]);
  const list = [...new Set(fields.split(/[\s,]+/).filter(Boolean))];
  if (list.length) parts.push(['$select', list.join(',')]);
  if (name(order)) parts.push(['$orderby', name(order) + (desc ? ' desc' : '')]);
  if (/^\d+$/.test(top)) parts.push(['$top', top]);
  if (/^\d+$/.test(skip) && Number(skip)) parts.push(['$skip', skip]);
  if (count) parts.push(['$count', 'true']);
  const link = `${start}/data/${set || 'EntityName'}${parts.length ? `?${parts.map(([k, v]) => `${k}=${encode(v)}`).join('&')}` : ''}`;
  return { link, plain: parts.map(([k, v]) => `${k}=${v}`), notes };
}
