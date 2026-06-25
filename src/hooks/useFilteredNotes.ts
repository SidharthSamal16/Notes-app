import { useMemo } from 'react';
import { useNotesStore, noteMatches } from '../store/useNotesStore';

export const useFilteredNotes = () => {
  const notes = useNotesStore(state => state.notes);
  const filters = useNotesStore(state => state.filters);
  return useMemo(() => {
    return [...notes]
      .filter(note => noteMatches(note, filters))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.order - b.order || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, filters]);
};
