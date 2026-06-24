import { useEffect } from 'react';
import { NoteGrid } from '../components/NoteGrid';
import { noteMatches, useNotesStore } from '../store/useNotesStore';

export function NotesPage() {
  const notes = useNotesStore(state => state.notes);
  const filters = useNotesStore(state => state.filters);
  const setFilters = useNotesStore(state => state.setFilters);
  useEffect(() => { setFilters({ showArchived: false, showTrash: false }); }, [setFilters]);
  const filtered = notes.filter(note => noteMatches(note, { ...filters, showArchived: false, showTrash: false })).sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.order - b.order || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  return (
    <div>
      <div className="mb-5"><h1 className="text-3xl font-black tracking-tight">Notes</h1><p className="text-sm text-zinc-500">All active notes. Drag cards to reorder or drop them onto folders.</p></div>
      <NoteGrid notes={filtered} />
    </div>
  );
}
