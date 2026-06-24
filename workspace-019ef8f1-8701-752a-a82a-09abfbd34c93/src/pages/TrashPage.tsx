import { useEffect } from 'react';
import { NoteGrid } from '../components/NoteGrid';
import { noteMatches, useNotesStore } from '../store/useNotesStore';

export function TrashPage() {
  const notes = useNotesStore(state => state.notes);
  const filters = useNotesStore(state => state.filters);
  const setFilters = useNotesStore(state => state.setFilters);
  const emptyTrash = useNotesStore(state => state.emptyTrash);
  useEffect(() => { setFilters({ showTrash: true, showArchived: false }); return () => setFilters({ showTrash: false }); }, [setFilters]);
  const filtered = notes.filter(note => noteMatches(note, { ...filters, showTrash: true, showArchived: false })).sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.order - b.order || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div><h1 className="text-3xl font-black tracking-tight">Trash</h1><p className="text-sm text-zinc-500">Recover deleted notes or permanently delete them.</p></div>
        {filtered.length > 0 && <button onClick={() => { if (confirm('Empty trash forever?')) emptyTrash(); }} className="rounded-full bg-rose-600 px-4 py-2 text-sm font-bold text-white">Empty trash</button>}
      </div>
      <NoteGrid notes={filtered} trash titleEmpty="Trash is empty" descriptionEmpty="Deleted notes will appear here until you permanently remove them." />
    </div>
  );
}
