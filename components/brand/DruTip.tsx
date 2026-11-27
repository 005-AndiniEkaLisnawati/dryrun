import { Mascot, type MascotMood } from './Mascot';

/** Dru kecil + balon tips, dipakai di bawah judul halaman. */
export function DruTip({ mood = 'happy', title, children, className = '' }: { mood?: MascotMood; title?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="shrink-0">
        <Mascot mood={mood} size={64} className="text-indigo-950" />
      </div>
      <div className="speech-bubble ml-1 min-w-0 flex-1 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white px-4 py-3 text-sm text-zinc-600 dark:border-indigo-500/20 dark:from-indigo-500/10 dark:to-zinc-900 dark:text-zinc-300">
        {title && <b className="mr-1 text-indigo-600 dark:text-indigo-300">{title}</b>}
        {children}
      </div>
    </div>
  );
}
