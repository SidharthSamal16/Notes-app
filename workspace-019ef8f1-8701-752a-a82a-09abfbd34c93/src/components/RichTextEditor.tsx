import { Archive, Bold, Braces, CheckSquare, Code2, Copy, Eye, FileJson, Heading1, Heading2, Heading3, Heart, Italic, Link, List, ListOrdered, Pin, Quote, Redo2, RotateCcw, Save, Star, Trash2, Underline, Undo2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Note, NoteColor, Priority } from '../types';
import { NOTE_COLORS, PRIORITIES } from '../data/constants';
import { useNotesStore } from '../store/useNotesStore';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback';
import { charCount, readingTime, wordCount } from '../utils/text';
import { htmlToMarkdown, markdownToHtml } from '../utils/markdown';
import { formatDateTime, toDateInputValue } from '../utils/dates';
import { TaskPanel } from './TaskPanel';

interface RichTextEditorProps { note: Note; onClose?: () => void; }

const ToolbarButton = ({ title, onClick, children, active }: { title: string; onClick: () => void; children: ReactNode; active?: boolean }) => (
  <button type="button" title={title} onMouseDown={e => e.preventDefault()} onClick={onClick} className={`icon-btn h-9 w-9 ${active ? 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-200' : ''}`}>{children}</button>
);

export function RichTextEditor({ note }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState(note.title);
  const [html, setHtml] = useState(note.content);
  const [markdown, setMarkdown] = useState(note.markdown || htmlToMarkdown(note.content));
  const [mode, setMode] = useState<'rich' | 'markdown' | 'preview'>('rich');
  const [savedAt, setSavedAt] = useState(note.updatedAt);

  const updateNote = useNotesStore(state => state.updateNote);
  const folders = useNotesStore(state => state.folders);
  const deleteNote = useNotesStore(state => state.deleteNote);
  const archiveNote = useNotesStore(state => state.archiveNote);
  const duplicateNote = useNotesStore(state => state.duplicateNote);
  const pinNote = useNotesStore(state => state.pinNote);
  const favoriteNote = useNotesStore(state => state.favoriteNote);
  const restoreVersion = useNotesStore(state => state.restoreVersion);
  const createFolder = useNotesStore(state => state.createFolder);

  useEffect(() => {
    setTitle(note.title);
    setHtml(note.content);
    setMarkdown(note.markdown || htmlToMarkdown(note.content));
    setSavedAt(note.updatedAt);
    if (editorRef.current && editorRef.current.innerHTML !== note.content) editorRef.current.innerHTML = note.content;
  }, [note.id]);

  useEffect(() => {
    if (mode === 'rich' && editorRef.current && editorRef.current.innerHTML !== html) {
      editorRef.current.innerHTML = html;
    }
    // Runs intentionally when switching editor modes or notes, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, note.id]);

  const persist = useDebouncedCallback((patch: Partial<Note>) => {
    updateNote(note.id, patch);
    setSavedAt(new Date().toISOString());
  }, 450);

  const saveTitle = (value: string) => {
    setTitle(value);
    persist({ title: value });
  };

  const saveHtml = useCallback((value: string) => {
    setHtml(value);
    const md = htmlToMarkdown(value);
    setMarkdown(md);
    persist({ content: value, markdown: md });
  }, [persist]);

  const saveMarkdown = (value: string) => {
    setMarkdown(value);
    const nextHtml = markdownToHtml(value);
    setHtml(nextHtml);
    persist({ markdown: value, content: nextHtml });
  };

  const exec = (command: string, value?: string) => {
    if (mode !== 'rich') setMode('rich');
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    saveHtml(editorRef.current?.innerHTML || '');
  };

  const createLink = () => {
    const url = prompt('Paste link URL');
    if (!url) return;
    exec('createLink', url.startsWith('http') ? url : `https://${url}`);
  };

  const insertChecklist = () => {
    editorRef.current?.focus();
    document.execCommand('insertHTML', false, '<label class="checkline"><input type="checkbox"/> Checklist item</label><br>');
    saveHtml(editorRef.current?.innerHTML || '');
  };

  const insertCodeBlock = () => {
    editorRef.current?.focus();
    document.execCommand('insertHTML', false, '<pre><code>// code block</code></pre><p><br></p>');
    saveHtml(editorRef.current?.innerHTML || '');
  };

  const setMeta = (patch: Partial<Note>) => updateNote(note.id, patch, true);
  const tagsValue = note.tags.join(', ');

  return (
    <div className="mx-auto grid max-w-7xl gap-5 xl:grid-cols-[1fr_22rem]">
      <main className="min-w-0 overflow-hidden rounded-[2rem] border border-zinc-200 bg-white/80 shadow-soft dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/85 px-3 py-2 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/85">
          <div className="flex flex-wrap items-center gap-1">
            <ToolbarButton title="Bold" onClick={() => exec('bold')}><Bold size={17}/></ToolbarButton>
            <ToolbarButton title="Italic" onClick={() => exec('italic')}><Italic size={17}/></ToolbarButton>
            <ToolbarButton title="Underline" onClick={() => exec('underline')}><Underline size={17}/></ToolbarButton>
            <span className="mx-1 h-7 w-px bg-zinc-200 dark:bg-zinc-800" />
            <ToolbarButton title="H1" onClick={() => exec('formatBlock', 'h1')}><Heading1 size={17}/></ToolbarButton>
            <ToolbarButton title="H2" onClick={() => exec('formatBlock', 'h2')}><Heading2 size={17}/></ToolbarButton>
            <ToolbarButton title="H3" onClick={() => exec('formatBlock', 'h3')}><Heading3 size={17}/></ToolbarButton>
            <ToolbarButton title="Bullet list" onClick={() => exec('insertUnorderedList')}><List size={17}/></ToolbarButton>
            <ToolbarButton title="Numbered list" onClick={() => exec('insertOrderedList')}><ListOrdered size={17}/></ToolbarButton>
            <ToolbarButton title="Checklist" onClick={insertChecklist}><CheckSquare size={17}/></ToolbarButton>
            <ToolbarButton title="Quote" onClick={() => exec('formatBlock', 'blockquote')}><Quote size={17}/></ToolbarButton>
            <ToolbarButton title="Code block" onClick={insertCodeBlock}><Code2 size={17}/></ToolbarButton>
            <ToolbarButton title="Link" onClick={createLink}><Link size={17}/></ToolbarButton>
            <span className="mx-1 h-7 w-px bg-zinc-200 dark:bg-zinc-800" />
            <ToolbarButton title="Undo" onClick={() => exec('undo')}><Undo2 size={17}/></ToolbarButton>
            <ToolbarButton title="Redo" onClick={() => exec('redo')}><Redo2 size={17}/></ToolbarButton>
            <ToolbarButton title="Markdown" active={mode === 'markdown'} onClick={() => setMode(mode === 'markdown' ? 'rich' : 'markdown')}><Braces size={17}/></ToolbarButton>
            <ToolbarButton title="Preview" active={mode === 'preview'} onClick={() => setMode(mode === 'preview' ? 'rich' : 'preview')}><Eye size={17}/></ToolbarButton>
          </div>
        </div>

        <div className="p-5 sm:p-8">
          <input
            value={title}
            onChange={e => saveTitle(e.target.value)}
            placeholder="Untitled"
            className="mb-5 w-full bg-transparent text-4xl font-black tracking-tight outline-none placeholder:text-zinc-300 dark:placeholder:text-zinc-700"
          />
          {mode === 'rich' && (
            <div
              ref={editorRef}
              className="prose-editor min-h-[52vh]"
              contentEditable
              suppressContentEditableWarning
              data-placeholder="Write something brilliant..."
              onInput={() => saveHtml(editorRef.current?.innerHTML || '')}
              onBlur={() => updateNote(note.id, { content: editorRef.current?.innerHTML || '', markdown: htmlToMarkdown(editorRef.current?.innerHTML || '') }, true)}
            />
          )}
          {mode === 'markdown' && (
            <textarea value={markdown} onChange={e => saveMarkdown(e.target.value)} className="min-h-[55vh] w-full resize-y rounded-3xl border border-zinc-200 bg-zinc-50 p-5 font-mono text-sm leading-7 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 dark:border-zinc-800 dark:bg-zinc-950 dark:focus:ring-violet-950" placeholder="# Markdown note" />
          )}
          {mode === 'preview' && (
            <div className="prose-editor min-h-[55vh] rounded-3xl bg-zinc-50 p-5 dark:bg-zinc-950" dangerouslySetInnerHTML={{ __html: html || markdownToHtml(markdown) }} />
          )}
        </div>
      </main>

      <aside className="space-y-4">
        <section className="rounded-[1.75rem] border border-zinc-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="mb-4 flex flex-wrap gap-2">
            <button className="chip" onClick={() => pinNote(note.id)}><Pin size={14}/>{note.pinned ? 'Unpin' : 'Pin'}</button>
            <button className="chip" onClick={() => favoriteNote(note.id)}><Star size={14} className={note.favorite ? 'fill-amber-400 text-amber-400' : ''}/>{note.favorite ? 'Favorited' : 'Favorite'}</button>
            <button className="chip" onClick={() => duplicateNote(note.id)}><Copy size={14}/>Duplicate</button>
            <button className="chip" onClick={() => archiveNote(note.id)}><Archive size={14}/>Archive</button>
            <button className="chip text-rose-600" onClick={() => deleteNote(note.id)}><Trash2 size={14}/>Trash</button>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-950"><p className="text-lg font-black">{wordCount(html)}</p><p className="text-[11px] text-zinc-500">Words</p></div>
            <div className="rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-950"><p className="text-lg font-black">{charCount(html)}</p><p className="text-[11px] text-zinc-500">Chars</p></div>
            <div className="rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-950"><p className="text-lg font-black">{readingTime(html)}</p><p className="text-[11px] text-zinc-500">Min</p></div>
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-zinc-500"><Save size={14}/> Auto-saved {formatDateTime(savedAt)}</p>
        </section>

        <section className="rounded-[1.75rem] border border-zinc-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
          <h3 className="mb-3 font-bold">Organize</h3>
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Folder
              <select className="input mt-1" value={note.folderId || ''} onChange={e => setMeta({ folderId: e.target.value || undefined })}>
                <option value="">No folder</option>
                {folders.map(folder => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
              </select>
            </label>
            <button className="chip" onClick={() => { const name = prompt('Folder name'); if (name) setMeta({ folderId: createFolder(name) }); }}>Create folder</button>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Category
              <input className="input mt-1" value={note.category || ''} onChange={e => setMeta({ category: e.target.value })} placeholder="Work, Personal, Ideas..." />
            </label>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Tags
              <input className="input mt-1" value={tagsValue} onChange={e => setMeta({ tags: e.target.value.split(',') })} placeholder="design, react, goals" />
            </label>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Color label
              <div className="mt-2 flex flex-wrap gap-2">
                {NOTE_COLORS.map(color => <button key={color.id} title={color.label} onClick={() => setMeta({ color: color.id as NoteColor })} className={`h-8 w-8 rounded-full border-2 ${color.dot} ${note.color === color.id ? 'border-zinc-950 dark:border-white' : 'border-transparent'}`} />)}
              </div>
            </label>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Due date
              <input className="input mt-1" type="date" value={toDateInputValue(note.dueDate)} onChange={e => setMeta({ dueDate: e.target.value ? new Date(e.target.value).toISOString() : undefined })}/>
            </label>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Priority
              <select className="input mt-1" value={note.priority} onChange={e => setMeta({ priority: e.target.value as Priority })}>
                {PRIORITIES.map(priority => <option key={priority.id} value={priority.id}>{priority.label}</option>)}
              </select>
            </label>
          </div>
        </section>

        <TaskPanel note={note} />

        <section className="rounded-[1.75rem] border border-zinc-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
          <h3 className="mb-3 flex items-center gap-2 font-bold"><FileJson size={18}/> Version history</h3>
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {note.versions.length === 0 && <p className="text-sm text-zinc-500">Versions are saved automatically as you edit.</p>}
            {note.versions.map(version => (
              <div key={version.id} className="rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-950/70">
                <p className="text-sm font-semibold line-clamp-1">{version.title || 'Untitled'}</p>
                <p className="text-xs text-zinc-500">{formatDateTime(version.savedAt)}</p>
                <button onClick={() => {
                  setTitle(version.title);
                  setHtml(version.content);
                  setMarkdown(version.markdown || htmlToMarkdown(version.content));
                  if (editorRef.current) editorRef.current.innerHTML = version.content;
                  restoreVersion(note.id, version.id);
                }} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-violet-600 dark:text-violet-300"><RotateCcw size={13}/> Restore</button>
              </div>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
