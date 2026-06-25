import { useEffect } from 'react';
import { NoteGrid } from '../components/NoteGrid';
import { noteMatches, useNotesStore } from '../store/useNotesStore';

export function FavoritesPage() {
  const notes = useNotesStore(state => state.notes);
  const filters = useNotesStore(state => state.filters);
  const setFilters = useNotesStore(state => state.setFilters);
  useEffect(() => { setFilters({ showArchived: false, showTrash: false, favoritesOnly: true }); return () => setFilters({ favoritesOnly: undefined }); }, [setFilters]);
  const filtered = notes.filter(note => noteMatches(note, { ...filters, showArchived: false, showTrash: false, favoritesOnly: true })).sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.order - b.order || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  return (
    <div>
      <div className="mb-5"><h1 className="text-3xl font-black tracking-tight">Favorites</h1><p className="text-sm text-zinc-500">Notes you marked as favorites.</p></div>
      <NoteGrid notes={filtered} titleEmpty="No favorite notes" descriptionEmpty="Mark any note as favorite to find it quickly here." />
    </div>
  );
}
