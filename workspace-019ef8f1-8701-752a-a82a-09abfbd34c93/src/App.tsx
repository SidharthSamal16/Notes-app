import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LockScreen } from './components/LockScreen';
import { ArchivePage } from './pages/ArchivePage';
import { Dashboard } from './pages/Dashboard';
import { FavoritesPage } from './pages/FavoritesPage';
import { NotePage } from './pages/NotePage';
import { NotesPage } from './pages/NotesPage';
import { SettingsPage } from './pages/SettingsPage';
import { TrashPage } from './pages/TrashPage';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useTheme } from './hooks/useTheme';
import { useNotesStore } from './store/useNotesStore';

export default function App() {
  useTheme();
  useKeyboardShortcuts();
  const locked = useNotesStore(state => state.settings.lockEnabled && state.settings.locked);
  if (locked) return <LockScreen />;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="notes" element={<NotesPage />} />
        <Route path="notes/:id" element={<NotePage />} />
        <Route path="favorites" element={<FavoritesPage />} />
        <Route path="archive" element={<ArchivePage />} />
        <Route path="trash" element={<TrashPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
