import { useEffect } from 'react';
import { NoteGrid } from '../components/NoteGrid';
import { noteMatches, useNotesStore } from '../store/useNotesStore';

export function ArchivePage() {
  const notes = useNotesStore(state => state.notes);
  const filters = useNotesStore(state => state.filters);
  const setFilters = useNotesStore(state => state.setFilters);
  useEffect(() => { setFilters({ showArchived: true, showTrash: false }); return () => setFilters({ showArchived: false }); }, [setFilters]);
  const filtered = notes.filter(note => noteMatches(note, { ...filters, showArchived: true, showTrash: false })).sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.order - b.order || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  return (
    <div>
      <div className="mb-5"><h1 className="text-3xl font-black tracking-tight">Archive</h1><p className="text-sm text-zinc-500">Archived notes are hidden from your main workspace and can be restored.</p></div>
      <NoteGrid notes={filtered} archived titleEmpty="Archive is empty" descriptionEmpty="Archive notes when you want to keep them but remove them from the main view." />
    </div>
  );
}
