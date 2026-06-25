import { Archive, BarChart3, FileText, FolderPlus, Heart, Home, Lock, Moon, Plus, Settings, Sun, Tags, Trash2 } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { useNotesStore } from '../store/useNotesStore';

const navClass = ({ isActive }: { isActive: boolean }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${isActive ? 'bg-violet-600 text-white shadow-glow' : 'text-zinc-600 hover:bg-white hover:text-violet-700 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-violet-300'}`;

export function Sidebar() {
  const navigate = useNavigate();
  const [folderName, setFolderName] = useState('');
  const createNote = useNotesStore(state => state.createNote);
  const createFolder = useNotesStore(state => state.createFolder);
  const folders = useNotesStore(state => state.folders);
  const notes = useNotesStore(state => state.notes);
  const tags = useMemo(() => Array.from(new Set(notes.flatMap(note => note.tags))).sort(), [notes]);
  const moveNoteToFolder = useNotesStore(state => state.moveNoteToFolder);
  const setDragNote = useNotesStore(state => state.setDragNote);
  const filters = useNotesStore(state => state.filters);
  const setFilters = useNotesStore(state => state.setFilters);
  const settings = useNotesStore(state => state.settings);
  const updateSettings = useNotesStore(state => state.updateSettings);
  const lockApp = useNotesStore(state => state.lockApp);

  const addNote = () => {
    const id = createNote({ folderId: filters.folderId });
    navigate(`/notes/${id}`);
  };
  const addFolder = () => {
    if (!folderName.trim()) return;
    createFolder(folderName);
    setFolderName('');
  };

  return (
    <aside className="hidden h-screen w-80 shrink-0 overflow-y-auto border-r border-zinc-200/70 bg-white/60 p-4 backdrop-blur-2xl dark:border-zinc-800 dark:bg-zinc-950/50 lg:block">
      <div className="mb-6 flex items-center gap-3 px-2">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-amber-400 text-white shadow-glow">
          <FileText size={24}/>
        </div>
        <div>
          <h1 className="text-lg font-black tracking-tight">Modern Notes</h1>
          <p className="text-xs text-zinc-500">Private · Offline · Fast</p>
        </div>
      </div>

      <button onClick={addNote} className="mb-5 flex w-full items-center justify-center gap-2 rounded-[1.25rem] bg-zinc-950 px-4 py-3 font-bold text-white shadow-soft transition hover:bg-violet-700 active:scale-95 dark:bg-white dark:text-zinc-950">
        <Plus size={19}/> New note
      </button>

      <nav className="space-y-1">
        <NavLink className={navClass} to="/"><Home size={19}/> Dashboard</NavLink>
        <NavLink className={navClass} to="/notes"><FileText size={19}/> Notes</NavLink>
        <NavLink className={navClass} to="/favorites"><Heart size={19}/> Favorites</NavLink>
        <NavLink className={navClass} to="/archive"><Archive size={19}/> Archive</NavLink>
        <NavLink className={navClass} to="/trash"><Trash2 size={19}/> Trash</NavLink>
        <NavLink className={navClass} to="/settings"><Settings size={19}/> Settings</NavLink>
      </nav>

      <div className="mt-7 rounded-[1.5rem] bg-white/70 p-3 dark:bg-zinc-900/70">
        <div className="mb-2 flex items-center justify-between px-1 text-xs font-bold uppercase tracking-wider text-zinc-500"><span>Folders</span><FolderPlus size={15}/></div>
        <div className="flex gap-2">
          <input value={folderName} onChange={e => setFolderName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addFolder(); }} placeholder="New folder" className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none dark:border-zinc-800 dark:bg-zinc-950" />
          <button onClick={addFolder} className="rounded-xl bg-violet-600 px-3 text-white"><Plus size={17}/></button>
        </div>
        <div className="mt-3 space-y-1">
          {folders.map(folder => (
            <button
              key={folder.id}
              onClick={() => { setFilters({ folderId: filters.folderId === folder.id ? undefined : folder.id }); navigate('/notes'); }}
              onDragOver={event => event.preventDefault()}
              onDrop={event => {
                event.preventDefault();
                const dragId = useNotesStore.getState().dragNoteId;
                if (dragId) moveNoteToFolder(dragId, folder.id);
                setDragNote(undefined);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition ${filters.folderId === folder.id ? 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-100' : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}
            >
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: folder.color }} /> {folder.name}
            </button>
          ))}
          {folders.length === 0 && <p className="px-2 py-2 text-xs text-zinc-500">Drag notes here after creating folders.</p>}
        </div>
      </div>

      {tags.length > 0 && <div className="mt-5 rounded-[1.5rem] bg-white/70 p-3 dark:bg-zinc-900/70">
        <div className="mb-2 flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wider text-zinc-500"><Tags size={15}/> Tags</div>
        <div className="flex flex-wrap gap-2">
          {tags.slice(0, 12).map(tag => <button key={tag} onClick={() => { setFilters({ tag: filters.tag === tag ? undefined : tag }); navigate('/notes'); }} className={`chip ${filters.tag === tag ? 'border-violet-400 text-violet-700 dark:text-violet-300' : ''}`}>#{tag}</button>)}
        </div>
      </div>}

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })} className="rounded-2xl bg-white/70 p-3 text-sm font-semibold dark:bg-zinc-900/70">
          {settings.theme === 'dark' ? <Sun className="mx-auto mb-1" size={18}/> : <Moon className="mx-auto mb-1" size={18}/>} Theme
        </button>
        <button onClick={lockApp} className="rounded-2xl bg-white/70 p-3 text-sm font-semibold dark:bg-zinc-900/70"><Lock className="mx-auto mb-1" size={18}/> Lock</button>
      </div>
      <div className="mt-6 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-4 text-white shadow-glow">
        <BarChart3 size={22}/>
        <p className="mt-2 text-sm font-semibold">Tip: Ctrl/⌘+N creates a note, Ctrl/⌘+/ focuses search.</p>
      </div>
    </aside>
  );
}
