import { Archive, CalendarClock, Copy, Heart, MoreVertical, Pin, RotateCcw, Star, Trash2 } from 'lucide-react';
import type { Note } from '../types';
import { NOTE_COLORS, PRIORITIES } from '../data/constants';
import { formatDate } from '../utils/dates';
import { highlightText, readingTime, stripHtml } from '../utils/text';

interface NoteCardProps {
  note: Note;
  query?: string;
  folderName?: string;
  trash?: boolean;
  archived?: boolean;
  onOpen: () => void;
  onDelete: () => void;
  onPermanentDelete?: () => void;
  onRestore?: () => void;
  onArchive: () => void;
  onRestoreArchive?: () => void;
  onDuplicate: () => void;
  onPin: () => void;
  onFavorite: () => void;
  onDragStart?: () => void;
  onDragOver?: () => void;
  onDrop?: () => void;
}

export function NoteCard({ note, query = '', folderName, trash, archived, onOpen, onDelete, onPermanentDelete, onRestore, onArchive, onRestoreArchive, onDuplicate, onPin, onFavorite, onDragStart, onDragOver, onDrop }: NoteCardProps) {
  const color = NOTE_COLORS.find(c => c.id === note.color) || NOTE_COLORS[0];
  const priority = PRIORITIES.find(p => p.id === note.priority) || PRIORITIES[0];
  const text = stripHtml(note.content || note.markdown).slice(0, 220);
  const activeTasks = note.tasks.filter(t => !t.archived);
  const completed = activeTasks.filter(t => t.completed).length;
  const progress = activeTasks.length ? Math.round((completed / activeTasks.length) * 100) : 0;
  return (
    <article
      draggable={!trash}
      onDragStart={onDragStart}
      onDragOver={(event) => { event.preventDefault(); onDragOver?.(); }}
      onDrop={(event) => { event.preventDefault(); onDrop?.(); }}
      className={`material-card group animate-floatIn overflow-hidden ${color.card}`}
    >
      <button onClick={onOpen} className="block w-full p-5 text-left">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-lg font-bold tracking-tight" dangerouslySetInnerHTML={{ __html: highlightText(note.title || 'Untitled', query) }} />
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Edited {formatDate(note.updatedAt)} · {readingTime(note.content)} min read</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {note.pinned && <Pin size={16} className="fill-violet-500 text-violet-500" />}
            {note.favorite && <Star size={16} className="fill-amber-400 text-amber-400" />}
            <span className={`h-3 w-3 rounded-full ${color.dot}`} />
          </div>
        </div>
        {text ? (
          <p className="line-clamp-5 text-sm leading-6 text-zinc-700 dark:text-zinc-300" dangerouslySetInnerHTML={{ __html: highlightText(text, query) }} />
        ) : (
          <p className="text-sm italic text-zinc-400">Empty note</p>
        )}
        {activeTasks.length > 0 && (
          <div className="mt-4 rounded-2xl bg-white/60 p-3 dark:bg-black/20">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300">
              <span>{completed}/{activeTasks.length} tasks</span><span>{progress}%</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {folderName && <span className="chip">{folderName}</span>}
          {note.category && <span className="chip">{note.category}</span>}
          {note.priority !== 'none' && <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priority.className}`}>{priority.label}</span>}
          {note.dueDate && <span className="chip"><CalendarClock size={13}/>{formatDate(note.dueDate)}</span>}
          {note.tags.slice(0, 3).map(tag => <span className="chip" key={tag}>#{tag}</span>)}
        </div>
      </button>
      <div className="flex items-center justify-between border-t border-zinc-200/60 px-3 py-2 dark:border-zinc-800/80">
        <button title="Favorite" className="icon-btn" onClick={onFavorite}><Heart size={18} className={note.favorite ? 'fill-rose-500 text-rose-500' : ''}/></button>
        <div className="flex items-center gap-1 opacity-100 md:opacity-0 md:transition md:group-hover:opacity-100">
          {!trash && <button title="Pin" className="icon-btn" onClick={onPin}><Pin size={18}/></button>}
          {!trash && <button title="Duplicate" className="icon-btn" onClick={onDuplicate}><Copy size={18}/></button>}
          {archived ? <button title="Restore archive" className="icon-btn" onClick={onRestoreArchive}><RotateCcw size={18}/></button> : !trash && <button title="Archive" className="icon-btn" onClick={onArchive}><Archive size={18}/></button>}
          {trash ? <button title="Restore" className="icon-btn" onClick={onRestore}><RotateCcw size={18}/></button> : <button title="Trash" className="icon-btn" onClick={onDelete}><Trash2 size={18}/></button>}
          {trash && <button title="Delete forever" className="icon-btn text-rose-600" onClick={onPermanentDelete}><Trash2 size={18}/></button>}
          <MoreVertical size={18} className="mx-2 text-zinc-400" />
        </div>
      </div>
    </article>
  );
}
