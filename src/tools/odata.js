import { build } from './link.js';

const form = document.querySelector('[data-odata]');
const $ = (s, from = form) => from.querySelector(s);
const rules = $('[data-rules]');
const pattern = $('template');
const signs = { text: [['eq', 'is'], ['ne', 'is not'], ['contains', 'contains']], number: [['eq', 'is'], ['ne', 'is not'], ['gt', 'is more than'], ['ge', 'is at least'], ['lt', 'is less than'], ['le', 'is at most']], date: [['ge', 'is on or after'], ['gt', 'is after'], ['le', 'is on or before'], ['lt', 'is before']], yesno: [['eq', 'is'], ['ne', 'is not']], enum: [['eq', 'is'], ['ne', 'is not']] };

function shape(row) {
  const kind = $('[name=kind]', row).value;
  const op = $('[name=op]', row);
  const old = op.value;
  op.replaceChildren(...signs[kind].map(([v, t]) => new Option(t, v)));
  if (signs[kind].some(([v]) => v === old)) op.value = old;
  const was = $('[name=value]', row);
  const box = document.createElement(kind === 'yesno' ? 'select' : 'input');
  box.name = 'value';
  if (kind === 'yesno') box.append(new Option('Yes'), new Option('No'));
  else if (kind === 'date') box.type = 'date';
  else if (kind === 'number') box.inputMode = 'decimal';
  was.replaceWith(box);
  $('.enum', row).hidden = kind !== 'enum';
}
function add(focus) {
  const row = pattern.content.firstElementChild.cloneNode(true);
  rules.append(row);
  shape(row);
  if (focus) $('[name=field]', row).focus();
  return row;
}
function show() {
  const all = (s) => $(`[name=${s}]`).value;
  const r = build({
    root: all('root'), entity: all('entity'), fields: all('fields'), order: all('order'), desc: $('[name=way]').value === 'desc', top: all('top'), skip: all('skip'), company: all('company'), join: $('[name=join]').value,
    all: $('[name=all]').checked, count: $('[name=count]').checked,
    rules: [...rules.children].map((row) => Object.fromEntries(['field', 'op', 'kind', 'value', 'type'].map((n) => [n, $(`[name=${n}]`, row).value]))),
  });
  $('output').textContent = r.link;
  $('[data-copy]').dataset.copy = r.link;
  $('[data-notes]').textContent = r.notes.join(' ');
  $('[data-join-row]').hidden = rules.children.length < 2;
}
form.addEventListener('submit', (e) => e.preventDefault());
form.addEventListener('input', show);
form.addEventListener('change', (e) => { if (e.target.name === 'kind') shape(e.target.closest('.rule')); show(); });
form.addEventListener('click', (e) => {
  if (e.target.closest('[data-add]')) { add(true); show(); }
  const x = e.target.closest('.rule-x');
  if (x) { x.closest('.rule').remove(); $('[data-add]').focus(); show(); }
  if (e.target.closest('[data-example]')) {
    rules.replaceChildren();
    for (const [n, v] of Object.entries({ entity: 'CustomersV3', fields: 'CustomerAccount, OrganizationName, CustomerGroupId', order: 'CustomerAccount', top: '10', company: 'usmf', skip: '' })) $(`[name=${n}]`).value = v;
    const row = add();
    $('[name=field]', row).value = 'OrganizationName'; $('[name=op]', row).value = 'contains'; $('[name=value]', row).value = 'retail';
    show();
  }
});
show();
