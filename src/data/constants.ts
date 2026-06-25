import type { NoteColor, Priority } from '../types';

export const NOTE_COLORS: { id: NoteColor; label: string; card: string; dot: string }[] = [
  { id: 'default', label: 'Default', card: 'bg-white dark:bg-zinc-900', dot: 'bg-zinc-300' },
  { id: 'rose', label: 'Rose', card: 'bg-rose-50 dark:bg-rose-950/40', dot: 'bg-rose-400' },
  { id: 'orange', label: 'Orange', card: 'bg-orange-50 dark:bg-orange-950/40', dot: 'bg-orange-400' },
  { id: 'amber', label: 'Amber', card: 'bg-amber-50 dark:bg-amber-950/40', dot: 'bg-amber-400' },
  { id: 'emerald', label: 'Emerald', card: 'bg-emerald-50 dark:bg-emerald-950/40', dot: 'bg-emerald-400' },
  { id: 'sky', label: 'Sky', card: 'bg-sky-50 dark:bg-sky-950/40', dot: 'bg-sky-400' },
  { id: 'violet', label: 'Violet', card: 'bg-violet-50 dark:bg-violet-950/40', dot: 'bg-violet-400' },
  { id: 'slate', label: 'Slate', card: 'bg-slate-100 dark:bg-slate-800', dot: 'bg-slate-400' },
];

export const PRIORITIES: { id: Priority; label: string; className: string }[] = [
  { id: 'none', label: 'None', className: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300' },
  { id: 'low', label: 'Low', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' },
  { id: 'medium', label: 'Medium', className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300' },
  { id: 'high', label: 'High', className: 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300' },
];
