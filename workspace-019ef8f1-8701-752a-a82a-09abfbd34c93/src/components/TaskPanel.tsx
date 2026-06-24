import { Archive, CalendarClock, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { Note } from '../types';
import { useNotesStore } from '../store/useNotesStore';

interface TaskPanelProps { note: Note; }

export function TaskPanel({ note }: TaskPanelProps) {
  const addTask = useNotesStore(state => state.addTask);
  const updateTask = useNotesStore(state => state.updateTask);
  const deleteTask = useNotesStore(state => state.deleteTask);
  const archiveCompletedTasks = useNotesStore(state => state.archiveCompletedTasks);
  const restoreArchivedTasks = useNotesStore(state => state.restoreArchivedTasks);
  const active = note.tasks.filter(t => !t.archived);
  const archived = note.tasks.filter(t => t.archived);
  const completed = active.filter(t => t.completed).length;
  const progress = active.length ? Math.round((completed / active.length) * 100) : 0;
  return (
    <section className="rounded-[1.75rem] border border-zinc-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-bold">Tasks</h3>
          <p className="text-xs text-zinc-500">{completed}/{active.length} complete · {progress}%</p>
        </div>
        <button onClick={() => addTask(note.id)} className="icon-btn bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-200"><Plus size={18}/></button>
      </div>
      <div className="mb-4 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div className="space-y-2">
        {active.map(task => (
          <div key={task.id} className="flex items-center gap-2 rounded-2xl bg-zinc-50 p-2 dark:bg-zinc-950/70">
            <input type="checkbox" checked={task.completed} onChange={e => updateTask(note.id, task.id, { completed: e.target.checked })} className="h-5 w-5 accent-violet-600" />
            <input value={task.text} onChange={e => updateTask(note.id, task.id, { text: e.target.value })} placeholder="Task description" className={`min-w-0 flex-1 bg-transparent text-sm outline-none ${task.completed ? 'text-zinc-400 line-through' : ''}`} />
            <button onClick={() => deleteTask(note.id, task.id)} className="icon-btn h-8 w-8"><Trash2 size={15}/></button>
          </div>
        ))}
      </div>
      {active.length === 0 && <p className="rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-500 dark:bg-zinc-950/70">No active tasks. Add to-dos, due dates and priority from note details.</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => archiveCompletedTasks(note.id)} className="chip"><Archive size={14}/> Archive completed</button>
        {archived.length > 0 && <button onClick={() => restoreArchivedTasks(note.id)} className="chip"><RotateCcw size={14}/> Restore {archived.length}</button>}
      </div>
      {note.dueDate && <p className="mt-3 flex items-center gap-2 text-xs text-zinc-500"><CalendarClock size={14}/> Due date set on note details.</p>}
    </section>
  );
}
