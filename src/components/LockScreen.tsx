import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useNotesStore } from '../store/useNotesStore';
import { verifyPin } from '../utils/security';

export function LockScreen() {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const settings = useNotesStore(state => state.settings);
  const unlockApp = useNotesStore(state => state.unlockApp);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await verifyPin(pin, settings.pinHash)) {
      setError('');
      unlockApp();
    } else {
      setError('Incorrect PIN. Try again.');
      setPin('');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,#ede7ff,transparent_30%),radial-gradient(circle_at_bottom_right,#ffd8ef,transparent_30%)] p-6 dark:bg-[radial-gradient(circle_at_top_left,#2d1d55,transparent_30%),radial-gradient(circle_at_bottom_right,#3b1025,transparent_30%)]">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[2rem] border border-white/60 bg-white/75 p-8 text-center shadow-glow backdrop-blur-2xl dark:border-white/10 dark:bg-zinc-950/75">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-glow">
          <LockKeyhole size={28}/>
        </div>
        <h1 className="text-2xl font-black tracking-tight">Notes locked</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">Enter your local PIN to unlock your private workspace on this device.</p>
        <input autoFocus inputMode="numeric" type="password" value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 12))} placeholder="PIN" className="input mt-6 text-center text-2xl tracking-[0.4em]" />
        {error && <p className="mt-3 text-sm font-semibold text-rose-600">{error}</p>}
        <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 py-3 font-bold text-white shadow-glow transition hover:bg-violet-700 active:scale-95"><ShieldCheck size={18}/> Unlock</button>
      </form>
    </div>
  );
}
