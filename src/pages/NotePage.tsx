import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { RichTextEditor } from '../components/RichTextEditor';
import { useNotesStore } from '../store/useNotesStore';

export function NotePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const note = useNotesStore(state => state.notes.find(n => n.id === id));
  const viewNote = useNotesStore(state => state.viewNote);
  const createNote = useNotesStore(state => state.createNote);

  useEffect(() => { if (id) viewNote(id); }, [id, viewNote]);

  if (!note) return <EmptyState title="Note not found" description="This note may have been permanently deleted." actionLabel="Create note" onAction={() => navigate(`/notes/${createNote()}`)} />;
  if (note.trashedAt) return <EmptyState title="This note is in trash" description="Restore it from Trash before editing, or permanently delete it there." />;
  return (
    <div className="space-y-4">
      <Link to="/notes" className="chip"><ArrowLeft size={14}/> Back to notes</Link>
      <RichTextEditor note={note} />
    </div>
  );
}
