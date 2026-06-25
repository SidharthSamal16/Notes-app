import { Menu, Plus, Search, X } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { SearchBar } from './SearchBar';
import { useNotesStore } from '../store/useNotesStore';

const mobileClass = ({ isActive }: { isActive: boolean }) => `rounded-2xl px-3 py-2 text-sm font-semibold ${isActive ? 'bg-violet-600 text-white' : 'text-zinc-600 dark:text-zinc-300'}`;

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const createNote = useNotesStore(state => state.createNote);
  const addNote = () => {
    const id = createNote({ folderId: useNotesStore.getState().filters.folderId });
    navigate(`/notes/${id}`);
  };
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#ede7ff,transparent_28%),radial-gradient(circle_at_bottom_right,#ffe2ef,transparent_25%)] dark:bg-[radial-gradient(circle_at_top_left,#24193d,transparent_28%),radial-gradient(circle_at_bottom_right,#2b1721,transparent_25%)]">
      <div className="flex">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-[#fdf8ff]/80 px-4 py-3 backdrop-blur-2xl dark:border-zinc-800 dark:bg-[#141218]/80 sm:px-6">
            <div className="flex items-center gap-3">
              <button className="icon-btn lg:hidden" onClick={() => setMobileOpen(true)}><Menu size={21}/></button>
              <SearchBar />
            </div>
          </header>
          <main className="p-4 pb-28 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>

      <button onClick={addNote} className="fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-glow transition hover:scale-105 active:scale-95 lg:hidden" aria-label="New note"><Plus size={28}/></button>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-x-3 top-3 rounded-[2rem] bg-white p-4 shadow-soft dark:bg-zinc-950" onClick={e => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <div className="font-black">Modern Notes</div>
              <button className="icon-btn" onClick={() => setMobileOpen(false)}><X size={20}/></button>
            </div>
            <nav className="flex flex-wrap gap-2">
              <NavLink onClick={() => setMobileOpen(false)} className={mobileClass} to="/">Dashboard</NavLink>
              <NavLink onClick={() => setMobileOpen(false)} className={mobileClass} to="/notes">Notes</NavLink>
              <NavLink onClick={() => setMobileOpen(false)} className={mobileClass} to="/favorites">Favorites</NavLink>
              <NavLink onClick={() => setMobileOpen(false)} className={mobileClass} to="/archive">Archive</NavLink>
              <NavLink onClick={() => setMobileOpen(false)} className={mobileClass} to="/trash">Trash</NavLink>
              <NavLink onClick={() => setMobileOpen(false)} className={mobileClass} to="/settings">Settings</NavLink>
            </nav>
            <button onClick={() => { setMobileOpen(false); addNote(); }} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-950 px-4 py-3 font-bold text-white dark:bg-white dark:text-zinc-950"><Plus size={18}/> New note</button>
          </div>
        </div>
      )}
    </div>
  );
}
