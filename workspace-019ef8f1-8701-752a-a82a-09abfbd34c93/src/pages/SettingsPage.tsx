import { Download, Grid2X2, Import, KeyRound, List, Moon, Pencil, Shield, Sun, Trash2, Upload } from 'lucide-react';
import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { useNotesStore } from '../store/useNotesStore';
import { hashPin } from '../utils/security';
import type { ImportPayload, ThemeMode, ViewMode } from '../types';

export function SettingsPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const settings = useNotesStore(state => state.settings);
  const updateSettings = useNotesStore(state => state.updateSettings);
  const setPinHash = useNotesStore(state => state.setPinHash);
  const exportData = useNotesStore(state => state.exportData);
  const importData = useNotesStore(state => state.importData);
  const folders = useNotesStore(state => state.folders);
  const updateFolder = useNotesStore(state => state.updateFolder);
  const deleteFolder = useNotesStore(state => state.deleteFolder);

  const downloadExport = () => {
    const payload = exportData();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `modern-notes-export-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Export created. Keep it somewhere safe.');
  };

  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result)) as ImportPayload;
        const mode = confirm('Replace all existing notes? Press Cancel to merge instead.') ? 'replace' : 'merge';
        importData(payload, mode);
        setMessage(`Import complete (${mode}).`);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Import failed.');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const savePin = async (event: FormEvent) => {
    event.preventDefault();
    if (pin.length < 4) { setMessage('PIN must be at least 4 digits.'); return; }
    setPinHash(await hashPin(pin));
    setPin('');
    setMessage('PIN lock enabled. The app will lock on reload or when you press Ctrl/⌘+K.');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div><h1 className="text-3xl font-black tracking-tight">Settings</h1><p className="text-sm text-zinc-500">Customize appearance, security, folders, and local data.</p></div>
      {message && <div className="rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-800 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-200">{message}</div>}

      <section className="material-card p-5">
        <h2 className="mb-4 text-xl font-black">Appearance</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Theme
            <select className="input mt-1" value={settings.theme} onChange={e => updateSettings({ theme: e.target.value as ThemeMode })}>
              <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
            </select>
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Default layout
            <select className="input mt-1" value={settings.viewMode} onChange={e => updateSettings({ viewMode: e.target.value as ViewMode })}>
              <option value="grid">Grid</option><option value="list">List</option>
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => updateSettings({ theme: 'light' })} className="chip"><Sun size={14}/> Light</button>
          <button onClick={() => updateSettings({ theme: 'dark' })} className="chip"><Moon size={14}/> Dark</button>
          <button onClick={() => updateSettings({ viewMode: 'grid' })} className="chip"><Grid2X2 size={14}/> Grid</button>
          <button onClick={() => updateSettings({ viewMode: 'list' })} className="chip"><List size={14}/> List</button>
        </div>
      </section>

      <section className="material-card p-5">
        <h2 className="mb-2 flex items-center gap-2 text-xl font-black"><Shield size={22}/> Security</h2>
        <p className="mb-4 text-sm leading-6 text-zinc-500">PIN lock is optional and local to this browser. The PIN hash is stored instead of the raw PIN. Export files are plain JSON, so protect them separately.</p>
        <form onSubmit={savePin} className="flex flex-col gap-3 sm:flex-row">
          <input inputMode="numeric" type="password" value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 12))} placeholder="New PIN (min 4 digits)" className="input" />
          <button className="inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 py-3 font-bold text-white shadow-glow"><KeyRound size={18}/> Enable PIN</button>
          {settings.lockEnabled && <button type="button" onClick={() => { setPinHash(undefined); setMessage('PIN lock disabled.'); }} className="rounded-2xl bg-zinc-200 px-5 py-3 font-bold dark:bg-zinc-800">Disable</button>}
        </form>
      </section>

      <section className="material-card p-5">
        <h2 className="mb-2 flex items-center gap-2 text-xl font-black"><Download size={22}/> Import / Export</h2>
        <p className="mb-4 text-sm leading-6 text-zinc-500">Back up or migrate every note, folder, tag, task, archive item, trash item, and version history as JSON.</p>
        <div className="flex flex-wrap gap-3">
          <button onClick={downloadExport} className="inline-flex items-center gap-2 rounded-2xl bg-zinc-950 px-5 py-3 font-bold text-white dark:bg-white dark:text-zinc-950"><Download size={18}/> Export JSON</button>
          <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-5 py-3 font-bold text-white"><Upload size={18}/> Import JSON</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={handleImport}/>
        </div>
      </section>

      <section className="material-card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-black"><Import size={22}/> Folder management</h2>
        <div className="space-y-2">
          {folders.map(folder => (
            <div key={folder.id} className="flex items-center gap-2 rounded-2xl bg-zinc-50 p-2 dark:bg-zinc-950/70">
              <input type="color" value={folder.color} onChange={e => updateFolder(folder.id, { color: e.target.value })} className="h-10 w-12 rounded-xl border-0 bg-transparent" />
              <input value={folder.name} onChange={e => updateFolder(folder.id, { name: e.target.value })} className="min-w-0 flex-1 bg-transparent outline-none" />
              <Pencil size={16} className="text-zinc-400" />
              <button className="icon-btn text-rose-600" onClick={() => { if (confirm('Delete folder? Notes will remain unfiled.')) deleteFolder(folder.id); }}><Trash2 size={17}/></button>
            </div>
          ))}
          {folders.length === 0 && <p className="rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-500 dark:bg-zinc-950/70">No folders yet. Create folders from the sidebar or from note details.</p>}
        </div>
      </section>
    </div>
  );
}
