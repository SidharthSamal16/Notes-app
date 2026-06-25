import { Filter, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { NOTE_COLORS, PRIORITIES } from '../data/constants';
import { useNotesStore } from '../store/useNotesStore';

export function SearchBar() {
  const [open, setOpen] = useState(false);
  const filters = useNotesStore(state => state.filters);
  const setFilters = useNotesStore(state => state.setFilters);
  const clearFilters = useNotesStore(state => state.clearFilters);
  const folders = useNotesStore(state => state.folders);
  const notes = useNotesStore(state => state.notes);
  const tags = useMemo(() => Array.from(new Set(notes.flatMap(note => note.tags))).sort(), [notes]);
  const categories = useMemo(() => Array.from(new Set(notes.map(note => note.category).filter(Boolean) as string[])).sort(), [notes]);
  const hasAdvanced = Boolean(filters.tag || filters.folderId || filters.category || filters.color || filters.priority || filters.dateFrom || filters.dateTo || filters.favoritesOnly);

  return (
    <div className="relative w-full max-w-4xl">
      <div className="glass-panel flex items-center gap-2 rounded-full px-3 py-2">
        <Search size={20} className="ml-2 text-zinc-400" />
        <input
          id="global-search"
          value={filters.query}
          onChange={event => setFilters({ query: event.target.value })}
          placeholder="Search notes, content, #tags, folders, dates..."
          className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-zinc-400"
        />
        {(filters.query || hasAdvanced) && <button className="icon-btn h-9 w-9" onClick={clearFilters}><X size={18}/></button>}
        <button className={`icon-btn h-9 w-9 ${open || hasAdvanced ? 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-200' : ''}`} onClick={() => setOpen(v => !v)}><Filter size={18}/></button>
      </div>
      {open && (
        <div className="glass-panel absolute left-0 right-0 top-14 z-30 rounded-[1.5rem] p-4 animate-floatIn">
          <div className="grid gap-3 md:grid-cols-3">
            <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Tag
              <select className="input mt-1" value={filters.tag || ''} onChange={e => setFilters({ tag: e.target.value || undefined })}>
                <option value="">Any tag</option>
                {tags.map(tag => <option key={tag} value={tag}>#{tag}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Folder
              <select className="input mt-1" value={filters.folderId || ''} onChange={e => setFilters({ folderId: e.target.value || undefined })}>
                <option value="">Any folder</option>
                {folders.map(folder => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Category
              <select className="input mt-1" value={filters.category || ''} onChange={e => setFilters({ category: e.target.value || undefined })}>
                <option value="">Any category</option>
                {categories.map(category => <option key={category} value={category}>{category}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Color
              <select className="input mt-1" value={filters.color || ''} onChange={e => setFilters({ color: (e.target.value || undefined) as typeof filters.color })}>
                <option value="">Any color</option>
                {NOTE_COLORS.map(color => <option key={color.id} value={color.id}>{color.label}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Priority
              <select className="input mt-1" value={filters.priority || ''} onChange={e => setFilters({ priority: (e.target.value || undefined) as typeof filters.priority })}>
                <option value="">Any priority</option>
                {PRIORITIES.map(priority => <option key={priority.id} value={priority.id}>{priority.label}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Favorites
              <select className="input mt-1" value={filters.favoritesOnly ? 'yes' : ''} onChange={e => setFilters({ favoritesOnly: e.target.value === 'yes' ? true : undefined })}>
                <option value="">All notes</option>
                <option value="yes">Favorites only</option>
              </select>
            </label>
            <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Updated from
              <input className="input mt-1" type="date" value={filters.dateFrom || ''} onChange={e => setFilters({ dateFrom: e.target.value || undefined })}/>
            </label>
            <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Updated to
              <input className="input mt-1" type="date" value={filters.dateTo || ''} onChange={e => setFilters({ dateTo: e.target.value || undefined })}/>
            </label>
            <button className="mt-5 rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 dark:bg-white dark:text-zinc-950" onClick={clearFilters}>Clear filters</button>
          </div>
        </div>
      )}
    </div>
  );
}
