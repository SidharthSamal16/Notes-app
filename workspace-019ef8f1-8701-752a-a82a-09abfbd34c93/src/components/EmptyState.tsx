import { Plus, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex min-h-[45vh] items-center justify-center p-6">
      <div className="max-w-md rounded-[2rem] border border-dashed border-violet-200 bg-white/60 p-8 text-center shadow-soft backdrop-blur dark:border-violet-900 dark:bg-zinc-900/50">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-glow">
          <Sparkles size={28} />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{description}</p>
        {actionLabel && onAction && (
          <button onClick={onAction} className="mt-6 inline-flex items-center gap-2 rounded-full bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-glow transition hover:bg-violet-700 active:scale-95">
            <Plus size={18} /> {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
