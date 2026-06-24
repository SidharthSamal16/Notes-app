import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotesStore } from '../store/useNotesStore';

export const useKeyboardShortcuts = () => {
  const navigate = useNavigate();
  const createNote = useNotesStore(state => state.createNote);
  const lockApp = useNotesStore(state => state.lockApp);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      const target = event.target as HTMLElement | null;
      if (event.key.toLowerCase() === 'n') {
        event.preventDefault();
        const id = createNote();
        navigate(`/notes/${id}`);
      }
      if (event.key === '/') {
        event.preventDefault();
        document.getElementById('global-search')?.focus();
      }
      if (event.key.toLowerCase() === 'k') {
        event.preventDefault();
        lockApp();
      }
      if (event.key.toLowerCase() === 's') {
        event.preventDefault();
        target?.blur();
        setTimeout(() => target?.focus?.(), 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [createNote, lockApp, navigate]);
};
