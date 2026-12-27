// The code colours, used by the editor and by the published post.
import { createLowlight } from 'lowlight';
import axapta from 'highlight.js/lib/languages/axapta';
import bash from 'highlight.js/lib/languages/bash';
import csharp from 'highlight.js/lib/languages/csharp';
import css from 'highlight.js/lib/languages/css';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import powershell from 'highlight.js/lib/languages/powershell';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';

export const languages = [['xpp', 'X++'], ['csharp', 'C#'], ['javascript', 'JavaScript'], ['typescript', 'TypeScript'], ['json', 'JSON'], ['xml', 'XML or HTML'], ['css', 'CSS'], ['sql', 'SQL'], ['powershell', 'PowerShell'], ['bash', 'Terminal'], ['python', 'Python'], ['text', 'Plain text']];

// X++ words that the bundled grammar doesn't know yet.
const xpp = (hljs) => {
  const g = axapta(hljs);
  const more = { keyword: ['crosscompany', 'validtimestate', 'optimisticlock', 'using', 'var', 'internal', 'const', 'readonly', 'instanceof', 'notexists', 'exists', 'outer', 'forupdate', 'firstonly', 'ttsbegin', 'ttscommit', 'ttsabort', 'insert_recordset', 'update_recordset', 'delete_from', 'setting', 'next', 'unchecked', 'changecompany'], built_in: ['str', 'int', 'int64', 'real', 'boolean', 'date', 'utcdatetime', 'container', 'guid', 'anytype', 'void'] };
  const words = g.keywords ?? {};
  const list = (x) => (Array.isArray(x) ? x : typeof x === 'string' ? x.split(/\s+/) : []);
  g.keywords = { ...words, keyword: [...new Set([...list(words.keyword), ...more.keyword])].filter((w) => !more.built_in.includes(w)), built_in: [...new Set([...list(words.built_in), ...more.built_in])] };
  return g;
};
export const lowlight = createLowlight({ xpp, bash, csharp, css, javascript, json, powershell, python, sql, typescript, xml, text: () => ({ name: 'Plain text', contains: [] }) });
export const known = (lang) => (languages.some(([id]) => id === lang) ? lang : { 'x++': 'xpp', axapta: 'xpp', cs: 'csharp', 'c#': 'csharp', js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript', html: 'xml', sh: 'bash', shell: 'bash', ps1: 'powershell', py: 'python' }[String(lang ?? '').toLowerCase()] ?? 'text');
export const label = (lang) => languages.find(([id]) => id === known(lang))[1];
