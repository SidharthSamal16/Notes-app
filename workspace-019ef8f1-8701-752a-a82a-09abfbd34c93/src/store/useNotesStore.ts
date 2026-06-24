import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AppSettings, DashboardStats, Folder, ImportPayload, Note, NoteColor, Priority, SearchFilters, TaskItem } from '../types';
import { uid } from '../utils/id';
import { nowIso, isToday } from '../utils/dates';
import { markdownToHtml } from '../utils/markdown';
import { stripHtml } from '../utils/text';

const defaultSettings: AppSettings = {
  theme: 'system',
  viewMode: 'grid',
  lockEnabled: false,
  locked: false,
};

interface NotesState {
  notes: Note[];
  folders: Folder[];
  filters: SearchFilters;
  selectedNoteId?: string;
  settings: AppSettings;
  dragNoteId?: string;
  createNote: (seed?: Partial<Note>) => string;
  updateNote: (id: string, patch: Partial<Note>, snapshot?: boolean) => void;
  deleteNote: (id: string) => void;
  restoreNote: (id: string) => void;
  permanentlyDeleteNote: (id: string) => void;
  emptyTrash: () => void;
  duplicateNote: (id: string) => string | undefined;
  pinNote: (id: string) => void;
  archiveNote: (id: string) => void;
  restoreArchivedNote: (id: string) => void;
  favoriteNote: (id: string) => void;
  viewNote: (id: string) => void;
  setSelectedNote: (id?: string) => void;
  addTask: (noteId: string, text?: string) => void;
  updateTask: (noteId: string, taskId: string, patch: Partial<TaskItem>) => void;
  deleteTask: (noteId: string, taskId: string) => void;
  archiveCompletedTasks: (noteId: string) => void;
  restoreArchivedTasks: (noteId: string) => void;
  createFolder: (name: string, color?: string) => string;
  updateFolder: (id: string, patch: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  moveNoteToFolder: (noteId: string, folderId?: string) => void;
  reorderNote: (dragId: string, targetId: string) => void;
  setDragNote: (id?: string) => void;
  setFilters: (patch: Partial<SearchFilters>) => void;
  clearFilters: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  setPinHash: (hash?: string) => void;
  lockApp: () => void;
  unlockApp: () => void;
  restoreVersion: (noteId: string, versionId: string) => void;
  exportData: () => ImportPayload;
  importData: (payload: ImportPayload, mode?: 'replace' | 'merge') => void;
  getStats: () => DashboardStats;
}

const normalizeTags = (tags?: string[]) => Array.from(new Set((tags || []).map(t => t.trim().replace(/^#/, '').toLowerCase()).filter(Boolean)));

const snapshotFor = (note: Note) => ({
  id: uid('ver'),
  title: note.title,
  content: note.content,
  markdown: note.markdown,
  tasks: note.tasks,
  savedAt: nowIso(),
});

const shouldSnapshot = (note: Note, snapshot?: boolean) => {
  if (snapshot) return true;
  const last = note.versions[0];
  if (!last) return true;
  return Date.now() - new Date(last.savedAt).getTime() > 1000 * 60 * 5;
};

const sortNotes = (notes: Note[]) => [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.order - b.order || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

export const useNotesStore = create<NotesState>()(
  persist(
    (set, get) => ({
      notes: [],
      folders: [],
      filters: { query: '' },
      selectedNoteId: undefined,
      settings: defaultSettings,
      dragNoteId: undefined,

      createNote: (seed = {}) => {
        const id = uid('note');
        const now = nowIso();
        const markdown = seed.markdown ?? '';
        const content = seed.content ?? (markdown ? markdownToHtml(markdown) : '');
        const note: Note = {
          id,
          title: seed.title ?? '',
          content,
          markdown,
          folderId: seed.folderId,
          category: seed.category ?? '',
          tags: normalizeTags(seed.tags),
          color: seed.color ?? 'default',
          pinned: seed.pinned ?? false,
          archived: seed.archived ?? false,
          trashedAt: undefined,
          favorite: seed.favorite ?? false,
          createdAt: now,
          updatedAt: now,
          dueDate: seed.dueDate,
          priority: seed.priority ?? 'none',
          tasks: seed.tasks ?? [],
          versions: [],
          viewedAt: now,
          order: seed.order ?? Date.now(),
        };
        set(state => ({ notes: [note, ...state.notes], selectedNoteId: id }));
        return id;
      },

      updateNote: (id, patch, snapshot) => set(state => ({
        notes: state.notes.map(note => {
          if (note.id !== id) return note;
          const versions = shouldSnapshot(note, snapshot) ? [snapshotFor(note), ...note.versions].slice(0, 30) : note.versions;
          return {
            ...note,
            ...patch,
            tags: patch.tags ? normalizeTags(patch.tags) : note.tags,
            updatedAt: nowIso(),
            versions,
          };
        })
      })),

      deleteNote: id => set(state => ({
        notes: state.notes.map(n => n.id === id ? { ...n, trashedAt: nowIso(), archived: false, updatedAt: nowIso() } : n),
        selectedNoteId: state.selectedNoteId === id ? undefined : state.selectedNoteId,
      })),

      restoreNote: id => set(state => ({ notes: state.notes.map(n => n.id === id ? { ...n, trashedAt: undefined, updatedAt: nowIso() } : n) })),

      permanentlyDeleteNote: id => set(state => ({
        notes: state.notes.filter(n => n.id !== id),
        selectedNoteId: state.selectedNoteId === id ? undefined : state.selectedNoteId,
      })),

      emptyTrash: () => set(state => ({ notes: state.notes.filter(n => !n.trashedAt), selectedNoteId: undefined })),

      duplicateNote: id => {
        const source = get().notes.find(n => n.id === id);
        if (!source) return undefined;
        return get().createNote({
          ...source,
          id: undefined,
          title: `${source.title || 'Untitled'} copy`,
          pinned: false,
          archived: false,
          favorite: false,
          versions: [],
          viewedAt: nowIso(),
          order: Date.now(),
        });
      },

      pinNote: id => set(state => ({ notes: state.notes.map(n => n.id === id ? { ...n, pinned: !n.pinned, updatedAt: nowIso() } : n) })),
      archiveNote: id => set(state => ({
        notes: state.notes.map(n => n.id === id ? { ...n, archived: true, pinned: false, updatedAt: nowIso() } : n),
        selectedNoteId: state.selectedNoteId === id ? undefined : state.selectedNoteId,
      })),
      restoreArchivedNote: id => set(state => ({ notes: state.notes.map(n => n.id === id ? { ...n, archived: false, updatedAt: nowIso() } : n) })),
      favoriteNote: id => set(state => ({ notes: state.notes.map(n => n.id === id ? { ...n, favorite: !n.favorite, updatedAt: nowIso() } : n) })),
      viewNote: id => set(state => ({ notes: state.notes.map(n => n.id === id ? { ...n, viewedAt: nowIso() } : n), selectedNoteId: id })),
      setSelectedNote: id => set({ selectedNoteId: id }),

      addTask: (noteId, text = '') => set(state => ({
        notes: state.notes.map(note => note.id === noteId ? {
          ...note,
          tasks: [...note.tasks, { id: uid('task'), text, completed: false, archived: false, createdAt: nowIso() }],
          updatedAt: nowIso(),
        } : note)
      })),
      updateTask: (noteId, taskId, patch) => set(state => ({
        notes: state.notes.map(note => {
          if (note.id !== noteId) return note;
          return {
            ...note,
            tasks: note.tasks.map(task => task.id === taskId ? {
              ...task,
              ...patch,
              completedAt: patch.completed === true ? nowIso() : patch.completed === false ? undefined : task.completedAt,
            } : task),
            updatedAt: nowIso(),
          };
        })
      })),
      deleteTask: (noteId, taskId) => set(state => ({ notes: state.notes.map(note => note.id === noteId ? { ...note, tasks: note.tasks.filter(t => t.id !== taskId), updatedAt: nowIso() } : note) })),
      archiveCompletedTasks: noteId => set(state => ({ notes: state.notes.map(note => note.id === noteId ? { ...note, tasks: note.tasks.map(t => t.completed ? { ...t, archived: true } : t), updatedAt: nowIso() } : note) })),
      restoreArchivedTasks: noteId => set(state => ({ notes: state.notes.map(note => note.id === noteId ? { ...note, tasks: note.tasks.map(t => ({ ...t, archived: false })), updatedAt: nowIso() } : note) })),

      createFolder: (name, color = '#6750A4') => {
        const id = uid('folder');
        const folder: Folder = { id, name: name.trim() || 'Untitled folder', color, order: Date.now(), createdAt: nowIso() };
        set(state => ({ folders: [...state.folders, folder].sort((a, b) => a.order - b.order) }));
        return id;
      },
      updateFolder: (id, patch) => set(state => ({ folders: state.folders.map(folder => folder.id === id ? { ...folder, ...patch } : folder) })),
      deleteFolder: id => set(state => ({
        folders: state.folders.filter(folder => folder.id !== id),
        notes: state.notes.map(note => note.folderId === id ? { ...note, folderId: undefined, updatedAt: nowIso() } : note),
      })),
      moveNoteToFolder: (noteId, folderId) => set(state => ({ notes: state.notes.map(note => note.id === noteId ? { ...note, folderId, updatedAt: nowIso() } : note) })),
      reorderNote: (dragId, targetId) => set(state => {
        const ordered = sortNotes(state.notes);
        const from = ordered.findIndex(n => n.id === dragId);
        const to = ordered.findIndex(n => n.id === targetId);
        if (from < 0 || to < 0 || from === to) return state;
        const [moved] = ordered.splice(from, 1);
        ordered.splice(to, 0, moved);
        const rank = new Map(ordered.map((n, index) => [n.id, index + 1]));
        return { notes: state.notes.map(n => rank.has(n.id) ? { ...n, order: rank.get(n.id)! } : n) };
      }),
      setDragNote: id => set({ dragNoteId: id }),

      setFilters: patch => set(state => ({ filters: { ...state.filters, ...patch } })),
      clearFilters: () => set({ filters: { query: '' } }),
      updateSettings: patch => set(state => ({ settings: { ...state.settings, ...patch } })),
      setPinHash: hash => set(state => ({ settings: { ...state.settings, pinHash: hash, lockEnabled: Boolean(hash), locked: Boolean(hash) } })),
      lockApp: () => set(state => ({ settings: { ...state.settings, locked: state.settings.lockEnabled } })),
      unlockApp: () => set(state => ({ settings: { ...state.settings, locked: false, lastUnlockedAt: nowIso() } })),

      restoreVersion: (noteId, versionId) => set(state => ({
        notes: state.notes.map(note => {
          if (note.id !== noteId) return note;
          const version = note.versions.find(v => v.id === versionId);
          if (!version) return note;
          return {
            ...note,
            versions: [snapshotFor(note), ...note.versions].slice(0, 30),
            title: version.title,
            content: version.content,
            markdown: version.markdown,
            tasks: version.tasks,
            updatedAt: nowIso(),
          };
        })
      })),

      exportData: () => ({ version: 1, exportedAt: nowIso(), notes: get().notes, folders: get().folders, settings: { theme: get().settings.theme, viewMode: get().settings.viewMode } }),
      importData: (payload, mode = 'merge') => {
        if (!payload || !Array.isArray(payload.notes) || !Array.isArray(payload.folders)) throw new Error('Invalid notes export file.');
        set(state => {
          if (mode === 'replace') return {
            notes: payload.notes,
            folders: payload.folders,
            selectedNoteId: undefined,
            settings: { ...state.settings, ...payload.settings, locked: state.settings.locked, lockEnabled: state.settings.lockEnabled, pinHash: state.settings.pinHash },
          };
          const existingNoteIds = new Set(state.notes.map(n => n.id));
          const existingFolderIds = new Set(state.folders.map(f => f.id));
          return {
            notes: [...state.notes, ...payload.notes.filter(n => !existingNoteIds.has(n.id))],
            folders: [...state.folders, ...payload.folders.filter(f => !existingFolderIds.has(f.id))],
          };
        });
      },

      getStats: () => {
        const notes = get().notes;
        return {
          totalNotes: notes.filter(n => !n.trashedAt && !n.archived).length,
          createdToday: notes.filter(n => !n.trashedAt && isToday(n.createdAt)).length,
          archivedNotes: notes.filter(n => !n.trashedAt && n.archived).length,
          completedTasks: notes.flatMap(n => n.tasks).filter(t => t.completed).length,
          favoriteNotes: notes.filter(n => !n.trashedAt && n.favorite).length,
        };
      },
    }),
    {
      name: 'modern-notes-vault-v1',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: state => ({ notes: state.notes, folders: state.folders, settings: state.settings }),
      onRehydrateStorage: () => state => {
        if (state?.settings.lockEnabled) state.settings.locked = true;
      },
    }
  )
);

export const selectActiveNotes = (state: NotesState) => sortNotes(state.notes.filter(n => !n.trashedAt && !n.archived));
export const selectArchivedNotes = (state: NotesState) => sortNotes(state.notes.filter(n => !n.trashedAt && n.archived));
export const selectTrashNotes = (state: NotesState) => sortNotes(state.notes.filter(n => n.trashedAt));
export const selectFavoriteNotes = (state: NotesState) => sortNotes(state.notes.filter(n => !n.trashedAt && n.favorite));
export const selectTags = (state: NotesState) => Array.from(new Set(state.notes.flatMap(n => n.tags))).sort();
export const selectCategories = (state: NotesState) => Array.from(new Set(state.notes.map(n => n.category).filter(Boolean) as string[])).sort();

export const noteMatches = (note: Note, filters: SearchFilters) => {
  if (filters.showTrash ? !note.trashedAt : note.trashedAt) return false;
  if (filters.showArchived ? !note.archived : note.archived) return false;
  if (filters.favoritesOnly && !note.favorite) return false;
  if (filters.folderId && note.folderId !== filters.folderId) return false;
  if (filters.tag && !note.tags.includes(filters.tag.toLowerCase())) return false;
  if (filters.category && note.category !== filters.category) return false;
  if (filters.color && note.color !== filters.color) return false;
  if (filters.priority && note.priority !== filters.priority) return false;
  if (filters.dateFrom && new Date(note.updatedAt) < new Date(filters.dateFrom)) return false;
  if (filters.dateTo) {
    const end = new Date(filters.dateTo);
    end.setHours(23, 59, 59, 999);
    if (new Date(note.updatedAt) > end) return false;
  }
  const q = filters.query.trim().toLowerCase();
  if (!q) return true;
  if (q.startsWith('#')) return note.tags.some(tag => tag.includes(q.slice(1)));
  const haystack = `${note.title} ${stripHtml(note.content)} ${note.markdown} ${note.tags.join(' ')} ${note.category || ''}`.toLowerCase();
  return haystack.includes(q);
};
