export type ThemeMode = 'light' | 'dark' | 'system';
export type Priority = 'none' | 'low' | 'medium' | 'high';
export type NoteColor = 'default' | 'rose' | 'orange' | 'amber' | 'emerald' | 'sky' | 'violet' | 'slate';
export type ViewMode = 'grid' | 'list';

export interface TaskItem {
  id: string;
  text: string;
  completed: boolean;
  archived: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface NoteVersion {
  id: string;
  title: string;
  content: string;
  markdown: string;
  tasks: TaskItem[];
  savedAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  markdown: string;
  folderId?: string;
  category?: string;
  tags: string[];
  color: NoteColor;
  pinned: boolean;
  archived: boolean;
  trashedAt?: string;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  priority: Priority;
  tasks: TaskItem[];
  versions: NoteVersion[];
  viewedAt?: string;
  order: number;
}

export interface Folder {
  id: string;
  name: string;
  color: string;
  parentId?: string;
  order: number;
  createdAt: string;
}

export interface SearchFilters {
  query: string;
  tag?: string;
  folderId?: string;
  category?: string;
  color?: NoteColor;
  priority?: Priority;
  dateFrom?: string;
  dateTo?: string;
  showArchived?: boolean;
  showTrash?: boolean;
  favoritesOnly?: boolean;
}

export interface AppSettings {
  theme: ThemeMode;
  viewMode: ViewMode;
  lockEnabled: boolean;
  pinHash?: string;
  locked: boolean;
  lastUnlockedAt?: string;
}

export interface ImportPayload {
  version: number;
  exportedAt: string;
  notes: Note[];
  folders: Folder[];
  settings?: Partial<AppSettings>;
}

export interface DashboardStats {
  totalNotes: number;
  createdToday: number;
  archivedNotes: number;
  completedTasks: number;
  favoriteNotes: number;
}
