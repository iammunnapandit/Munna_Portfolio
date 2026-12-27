import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { TableKit } from '@tiptap/extension-table';
import { Placeholder } from '@tiptap/extensions';
import { sendPicture } from './api.js';
import { languages, lowlight } from './code.js';
import { Highlighter, Picture, Video } from './nodes.jsx';
import { youtubeId } from './render.js';

const icons = {
  bold: <path d="M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z" />, italic: <path d="M10 5h8M6 19h8M14.500 5l-5 14" />, strike: <path d="M4 12h16M16.500 7.500C16 5.500 14 5 12 5c-2.500 0-4.500 1-4.500 3.500M7.500 16c.500 2 2.300 3 4.500 3 2.600 0 4.700-1.200 4.700-3.500" />,
  highlight: <path d="m9 14 7-9 4 3-7 9zM9 14l-3 3 2.500 2H12l1-2M4 21h9" />, code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />, link: <path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1" />,
  bullets: <path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01" />, numbers: <path d="M10 6h10M10 12h10M10 18h10M4 4.500 5.500 4v4.500M4 14.500c0-1.800 2.500-1.500 2.500 0 0 1-2.500 2-2.500 3.500h2.700" />, quote: <path d="M5 17c3-1 4-3 4-6H5V6h5v5c0 4-2 6-5 6zM14 17c3-1 4-3 4-6h-4V6h5v5c0 4-2 6-5 6z" />,
  block: <path d="M4 5h16v14H4zM9 9.500 6.500 12 9 14.500M15 9.500l2.500 2.500-2.500 2.500M13 9l-2 6" />, picture: <path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01" />, video: <path d="M3 6h18v12H3zM10 9.500v5l4.500-2.500z" />, table: <path d="M4 5h16v14H4zM4 10h16M4 14.500h16M10 5v14" />, line: <path d="M4 12h16" />, undo: <path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3" />, redo: <path d="m16 5 4 4-4 4M20 9H10a5 5 0 0 0 0 10h3" />,
};
const Tool = ({ icon, label, on, ...rest }) => (
  <button type="button" className="tool" title={label} aria-label={label} aria-pressed={on ?? undefined} onMouseDown={(e) => e.preventDefault()} {...rest}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[icon]}</svg>
  </button>
);

// Word, Google Docs and websites paste their own headings and pictures. Keep the words, fit them to a post.
export function tidyPaste(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const swap = (from, to) => doc.querySelectorAll(from).forEach((el) => { const n = doc.createElement(to); n.append(...el.childNodes); el.replaceWith(n); });
  swap('h1', 'h2'); swap('h4, h5, h6', 'h3');
  return doc.body.innerHTML;
}

export const extensions = () => [
  StarterKit.configure({ heading: { levels: [2, 3] }, codeBlock: false, underline: false, link: { openOnClick: false, autolink: true, defaultProtocol: 'https', HTMLAttributes: { target: null, rel: null } } }),
  CodeBlockLowlight.configure({ lowlight, defaultLanguage: 'xpp', enableTabIndentation: true, tabSize: 4 }),
  TableKit.configure({ table: { resizable: false } }), Picture, Video, Highlighter,
];

export default function Editor({ doc, lang, posts, onChange, onProblem }) {
  const [busy, setBusy] = useState(0);
  const [ask, setAsk] = useState(null); // 'link' or 'video'
  const [answer, setAnswer] = useState('');
  const pick = useRef(null);
  const editor = useRef(null);

  async function addPictures(files, at) {
    for (const file of files) {
      setBusy((n) => n + 1);
      try {
        const pic = await sendPicture(file);
        const node = { type: 'image', attrs: { ...pic, alt: '', caption: '' } };
        if (at === undefined) editor.current.chain().focus().insertContent(node).run();
        else editor.current.chain().focus().insertContentAt(Math.min(at, editor.current.state.doc.content.size), node).run();
      } catch (e) { onProblem(e.message); }
      setBusy((n) => n - 1);
    }
  }
  // Pictures that came inside pasted text (Word does this) are sent to the site and pointed at the new copy.
  async function keepPasted() {
    const found = new Set();
    editor.current.state.doc.descendants((n) => { if (n.type.name === 'image' && n.attrs.src.startsWith('data:')) found.add(n.attrs.src); });
    for (const src of found) {
      setBusy((n) => n + 1);
      let pic = null;
      try { pic = await sendPicture(await (await fetch(src)).blob()); } catch (e) { onProblem(e.message); }
      const { tr, doc: now } = editor.current.state;
      now.descendants((n, pos) => { if (n.type.name === 'image' && n.attrs.src === src) { if (pic) tr.setNodeMarkup(pos, null, { ...n.attrs, ...pic }); else tr.delete(tr.mapping.map(pos), tr.mapping.map(pos + n.nodeSize)); } });
      editor.current.view.dispatch(tr);
      setBusy((n) => n - 1);
    }
  }

  const ed = useEditor({
    extensions: [
      ...extensions(),
      Placeholder.configure({ placeholder: 'Start writing here. Paste a picture or a YouTube link and it goes in.' }),
    ],
    content: doc,
    editorProps: {
      attributes: { class: 'prose', 'aria-label': 'Post', role: 'textbox', 'aria-multiline': 'true', spellcheck: 'true' },
      transformPastedHTML: tidyPaste,
      handlePaste(view, e) {
        const files = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith('image/'));
        const html = e.clipboardData?.getData('text/html') ?? '';
        const text = (e.clipboardData?.getData('text/plain') ?? '').trim();
        if (files.length && !text) { addPictures(files); return true; }
        const id = !/\s/.test(text) && youtubeId(text);
        const { $from, empty } = view.state.selection;
        if (id && empty && $from.parent.type.name === 'paragraph' && !$from.parent.content.size) { editor.current.commands.insertContent({ type: 'video', attrs: { id } }); return true; }
        if (/<img[^>]+src=["']data:/i.test(html)) setTimeout(keepPasted);
        if (/<img[^>]+src=["'](https?|file|blob):/i.test(html)) onProblem('The words were pasted, but pictures from other places weren’t. Add those from your computer.');
        return false;
      },
      handleDrop(view, e) {
        const files = [...(e.dataTransfer?.files ?? [])].filter((f) => f.type.startsWith('image/'));
        if (!files.length) return false;
        e.preventDefault();
        addPictures(files, view.posAtCoords({ left: e.clientX, top: e.clientY })?.pos);
        return true;
      },
    },
    onUpdate: ({ editor: x }) => onChange(x.getJSON()),
  });
  editor.current = ed;
  useEffect(() => { ed?.view.dom.setAttribute('lang', lang); }, [ed, lang]);

  const is = useEditorState({
    editor: ed,
    selector: ({ editor: x }) => ({
      bold: x.isActive('bold'), italic: x.isActive('italic'), strike: x.isActive('strike'), highlight: x.isActive('highlight'), code: x.isActive('code'), link: x.isActive('link'), href: x.getAttributes('link').href ?? '',
      bullets: x.isActive('bulletList'), numbers: x.isActive('orderedList'), quote: x.isActive('blockquote'), block: x.isActive('codeBlock'), language: x.getAttributes('codeBlock').language ?? 'xpp', table: x.isActive('table'),
      style: x.isActive('heading', { level: 2 }) ? '2' : x.isActive('heading', { level: 3 }) ? '3' : '0', undo: x.can().undo(), redo: x.can().redo(),
    }),
  });
  if (!ed) return null;
  const go = () => ed.chain().focus();
  const close = () => { setAsk(null); setAnswer(''); };

  function submit(e) {
    e.preventDefault();
    if (ask === 'video') {
      const id = youtubeId(answer);
      if (!id) { onProblem('That isn’t a YouTube link. Copy it from the Share button under the video.'); return; }
      go().insertContent({ type: 'video', attrs: { id } }).run();
    } else {
      let href = answer.trim();
      const own = posts.find((p) => p.title === href);
      if (own) href = `/blog/${own.slug}`;
      if (!href) go().extendMarkRange('link').unsetLink().run();
      else {
        if (!/^(https?:|mailto:|\/|#)/i.test(href)) href = /^\S+@\S+\.\S+$/.test(href) ? `mailto:${href}` : `https://${href}`;
        if (ed.state.selection.empty && !is.link) go().insertContent({ type: 'text', text: own?.title ?? answer.trim(), marks: [{ type: 'link', attrs: { href } }] }).run();
        else go().extendMarkRange('link').setLink({ href }).run();
      }
    }
    close();
  }

  return (
    <div className="editor">
      <div className="tools" role="toolbar" aria-label="Formatting">
        <select aria-label="Text style" value={is.style} disabled={is.block} onChange={(e) => (e.target.value === '0' ? go().setParagraph().run() : go().setHeading({ level: Number(e.target.value) }).run())}>
          <option value="0">Text</option><option value="2">Heading</option><option value="3">Small heading</option>
        </select>
        <span className="tool-set">
          <Tool icon="bold" label="Bold" on={is.bold} onClick={() => go().toggleBold().run()} />
          <Tool icon="italic" label="Italic" on={is.italic} onClick={() => go().toggleItalic().run()} />
          <Tool icon="strike" label="Strike through" on={is.strike} onClick={() => go().toggleStrike().run()} />
          <Tool icon="highlight" label="Highlighter" on={is.highlight} onClick={() => go().toggleMark('highlight').run()} />
          <Tool icon="code" label="Code word" on={is.code} onClick={() => go().toggleCode().run()} />
          <Tool icon="link" label="Link" on={is.link} onClick={() => { setAnswer(is.href); setAsk(ask === 'link' ? null : 'link'); }} />
        </span>
        <span className="tool-set">
          <Tool icon="bullets" label="Bullet list" on={is.bullets} onClick={() => go().toggleBulletList().run()} />
          <Tool icon="numbers" label="Numbered list" on={is.numbers} onClick={() => go().toggleOrderedList().run()} />
          <Tool icon="quote" label="Quote" on={is.quote} onClick={() => go().toggleBlockquote().run()} />
        </span>
        <span className="tool-set">
          <Tool icon="block" label="Code" on={is.block} onClick={() => go().toggleCodeBlock().run()} />
          <Tool icon="picture" label="Picture" onClick={() => pick.current.click()} />
          <Tool icon="video" label="YouTube video" onClick={() => { setAnswer(''); setAsk(ask === 'video' ? null : 'video'); }} />
          <Tool icon="table" label="Table" on={is.table} onClick={() => go().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} disabled={is.table} />
          <Tool icon="line" label="Break" onClick={() => go().setHorizontalRule().run()} />
        </span>
        <span className="tool-set">
          <Tool icon="undo" label="Undo" disabled={!is.undo} onClick={() => go().undo().run()} />
          <Tool icon="redo" label="Redo" disabled={!is.redo} onClick={() => go().redo().run()} />
        </span>
        <input ref={pick} type="file" accept="image/*" multiple hidden onChange={(e) => { addPictures([...e.target.files]); e.target.value = ''; }} />
        {(is.block || is.table || ask || busy > 0) && (
          <div className="tool-more">
            {is.block && <label>Language <select value={is.language} onChange={(e) => go().updateAttributes('codeBlock', { language: e.target.value }).run()}>{languages.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>}
            {is.table && <>
              <button type="button" onClick={() => go().addRowAfter().run()}>Add row</button><button type="button" onClick={() => go().addColumnAfter().run()}>Add column</button>
              <button type="button" onClick={() => go().deleteRow().run()}>Remove row</button><button type="button" onClick={() => go().deleteColumn().run()}>Remove column</button><button type="button" onClick={() => go().deleteTable().run()}>Remove table</button>
            </>}
            {ask && (
              <form onSubmit={submit}>
                <label>{ask === 'video' ? 'YouTube link' : 'Link to a page, or one of your posts'}<input autoFocus value={answer} list={ask === 'link' ? 'own-posts' : undefined} onChange={(e) => setAnswer(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && close()} /></label>
                <datalist id="own-posts">{posts.map((p) => <option key={p.id} value={p.title} />)}</datalist>
                <button className="strong">{ask === 'video' ? 'Add video' : answer.trim() || !is.link ? 'Save link' : 'Remove link'}</button><button type="button" onClick={close}>Cancel</button>
              </form>
            )}
            {busy > 0 && <span role="status">Adding the picture…</span>}
          </div>
        )}
      </div>
      <EditorContent editor={ed} />
    </div>
  );
}
