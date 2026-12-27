// The parts of a post that a plain editor doesn't have: pictures with a caption, YouTube videos and highlighter.
import { Mark, Node, mergeAttributes } from '@tiptap/core';
import { NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import { youtubeId } from './render.js';

function PictureView({ node, updateAttributes, deleteNode, selected }) {
  const { src, alt, caption, width, height } = node.attrs;
  return (
    <NodeViewWrapper as="figure" className={`pic ${selected ? 'picked' : ''}`}>
      <img src={src} alt={alt} width={width || undefined} height={height || undefined} data-drag-handle="" />
      <div className="pic-words" contentEditable={false}>
        <label className={alt.trim() ? '' : 'todo'}>What does it show?<input value={alt} maxLength={300} onChange={(e) => updateAttributes({ alt: e.target.value })} /></label>
        <label>Caption, if it needs one<input value={caption} maxLength={300} onChange={(e) => updateAttributes({ caption: e.target.value })} /></label>
        <button type="button" onClick={deleteNode}>Remove</button>
      </div>
    </NodeViewWrapper>
  );
}
export const Picture = Node.create({
  name: 'image', group: 'block', atom: true, draggable: true,
  addAttributes: () => ({ src: { default: '' }, alt: { default: '' }, caption: { default: '', rendered: false }, width: { default: 0 }, height: { default: 0 } }),
  parseHTML: () => [{ tag: 'img[src^="/media/"]' }, { tag: 'img[src^="data:image/"]' }],
  renderHTML: ({ HTMLAttributes }) => ['img', mergeAttributes(HTMLAttributes)],
  addNodeView: () => ReactNodeViewRenderer(PictureView),
});

function VideoView({ node, deleteNode, selected }) {
  return (
    <NodeViewWrapper className={`clip ${selected ? 'picked' : ''}`} data-drag-handle="">
      <img src={`https://i.ytimg.com/vi/${node.attrs.id}/hqdefault.jpg`} alt="YouTube video" />
      <button type="button" className="clip-remove" contentEditable={false} onClick={deleteNode}>Remove</button>
    </NodeViewWrapper>
  );
}
export const Video = Node.create({
  name: 'video', group: 'block', atom: true, draggable: true,
  addAttributes: () => ({ id: { default: '', parseHTML: (el) => el.dataset.youtube || youtubeId(el.getAttribute('src')), renderHTML: ({ id }) => ({ 'data-youtube': id }) } }),
  parseHTML: () => [{ tag: 'div[data-youtube]' }, { tag: 'iframe[src*="youtube"]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', HTMLAttributes],
  addNodeView: () => ReactNodeViewRenderer(VideoView),
});

export const Highlighter = Mark.create({
  name: 'highlight',
  parseHTML: () => [{ tag: 'mark' }],
  renderHTML: () => ['mark', 0],
  addKeyboardShortcuts() { return { 'Mod-Shift-h': () => this.editor.commands.toggleMark('highlight') }; },
});
