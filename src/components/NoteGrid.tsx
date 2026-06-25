import { useNavigate } from 'react-router-dom';
import type { Note } from '../types';
import { useNotesStore } from '../store/useNotesStore';
import { NoteCard } from './NoteCard';
import { EmptyState } from './EmptyState';

interface NoteGridProps {
  notes: Note[];
  titleEmpty?: string;
  descriptionEmpty?: string;
  trash?: boolean;
  archived?: boolean;
}

export function NoteGrid({ notes, titleEmpty = 'No notes yet', descriptionEmpty = 'Create your first private note. It will be stored locally on this device.', trash, archived }: NoteGridProps) {
  const navigate = useNavigate();
  const folders = useNotesStore(state => state.folders);
  const createNote = useNotesStore(state => state.createNote);
  const deleteNote = useNotesStore(state => state.deleteNote);
  const restoreNote = useNotesStore(state => state.restoreNote);
  const permanentlyDeleteNote = useNotesStore(state => state.permanentlyDeleteNote);
  const duplicateNote = useNotesStore(state => state.duplicateNote);
  const pinNote = useNotesStore(state => state.pinNote);
  const archiveNote = useNotesStore(state => state.archiveNote);
  const restoreArchivedNote = useNotesStore(state => state.restoreArchivedNote);
  const favoriteNote = useNotesStore(state => state.favoriteNote);
  const viewNote = useNotesStore(state => state.viewNote);
  const setDragNote = useNotesStore(state => state.setDragNote);
  const reorderNote = useNotesStore(state => state.reorderNote);
  const query = useNotesStore(state => state.filters.query);
  const viewMode = useNotesStore(state => state.settings.viewMode);

  const newNote = () => {
    const id = createNote();
    navigate(`/notes/${id}`);
  };

  if (!notes.length) return <EmptyState title={titleEmpty} description={descriptionEmpty} actionLabel={!trash && !archived ? 'New note' : undefined} onAction={!trash && !archived ? newNote : undefined} />;

  return (
    <div className={viewMode === 'grid' ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4' : 'grid grid-cols-1 gap-3'}>
      {notes.map(note => (
        <NoteCard
          key={note.id}
          note={note}
          query={query}
          folderName={folders.find(f => f.id === note.folderId)?.name}
          trash={trash}
          archived={archived}
          onOpen={() => { viewNote(note.id); navigate(`/notes/${note.id}`); }}
          onDelete={() => deleteNote(note.id)}
          onRestore={() => restoreNote(note.id)}
          onPermanentDelete={() => { if (confirm('Delete this note forever? This cannot be undone.')) permanentlyDeleteNote(note.id); }}
          onDuplicate={() => { const id = duplicateNote(note.id); if (id) navigate(`/notes/${id}`); }}
          onPin={() => pinNote(note.id)}
          onArchive={() => archiveNote(note.id)}
          onRestoreArchive={() => restoreArchivedNote(note.id)}
          onFavorite={() => favoriteNote(note.id)}
          onDragStart={() => setDragNote(note.id)}
          onDrop={() => {
            const dragId = useNotesStore.getState().dragNoteId;
            if (dragId) reorderNote(dragId, note.id);
            setDragNote(undefined);
          }}
        />
      ))}
    </div>
  );
}
