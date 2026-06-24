import { Archive, CheckCircle2, FileText, Plus, Star, Sunrise } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { NoteGrid } from '../components/NoteGrid';
import { useNotesStore } from '../store/useNotesStore';

function StatCard({ label, value, icon: Icon, gradient }: { label: string; value: number; icon: typeof FileText; gradient: string }) {
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-white/60 bg-white/70 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-glow ${gradient}`}><Icon size={23}/></div>
      <p className="text-3xl font-black tracking-tight">{value}</p>
      <p className="text-sm font-medium text-zinc-500">{label}</p>
    </div>
  );
}

export function Dashboard() {
  const navigate = useNavigate();
  const notes = useNotesStore(state => state.notes);
  const getStats = useNotesStore(state => state.getStats);
  const createNote = useNotesStore(state => state.createNote);
  const stats = getStats();
  const recent = [...notes].filter(n => !n.trashedAt && !n.archived).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 6);
  const favorites = [...notes].filter(n => !n.trashedAt && n.favorite).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 4);
  const newNote = () => { const id = createNote(); navigate(`/notes/${id}`); };
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-600 via-fuchsia-600 to-amber-400 p-6 text-white shadow-glow sm:p-8">
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_20%,white,transparent_20%),radial-gradient(circle_at_80%_30%,white,transparent_16%)]" />
        <div className="relative max-w-3xl">
          <p className="mb-2 inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur">Offline-first workspace</p>
          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Capture ideas beautifully, privately, and instantly.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">Create rich notes, tasks, folders, tags, color labels, archives, trash recovery, version history, PIN lock, and PWA offline access — all stored locally.</p>
          <button onClick={newNote} className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-bold text-violet-700 shadow-soft transition hover:scale-105 active:scale-95"><Plus size={18}/> Start a note</button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total notes" value={stats.totalNotes} icon={FileText} gradient="bg-violet-600" />
        <StatCard label="Created today" value={stats.createdToday} icon={Sunrise} gradient="bg-fuchsia-600" />
        <StatCard label="Archived" value={stats.archivedNotes} icon={Archive} gradient="bg-sky-600" />
        <StatCard label="Completed tasks" value={stats.completedTasks} icon={CheckCircle2} gradient="bg-emerald-600" />
        <StatCard label="Favorites" value={stats.favoriteNotes} icon={Star} gradient="bg-amber-500" />
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div><h2 className="text-2xl font-black tracking-tight">Recent notes</h2><p className="text-sm text-zinc-500">Your latest active notes.</p></div>
          <button onClick={() => navigate('/notes')} className="chip">View all</button>
        </div>
        <NoteGrid notes={recent} titleEmpty="No notes yet" descriptionEmpty="Your dashboard is ready. Create your first note to see recent items here." />
      </section>

      {favorites.length > 0 && <section>
        <div className="mb-4"><h2 className="text-2xl font-black tracking-tight">Favorite notes</h2><p className="text-sm text-zinc-500">Pinned to your attention.</p></div>
        <NoteGrid notes={favorites} />
      </section>}
    </div>
  );
}
