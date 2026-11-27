import { Mascot, type MascotMood } from './Mascot';

/** Catatan pelatih dari Dru — dipakai di bawah judul halaman. */
export function DruTip({ mood = 'happy', title, children, className = '' }: { mood?: MascotMood; title?: string; children: React.ReactNode; className?: string }) {
  return (
    <aside className={`flex items-stretch border-l-[6px] border-track bg-ink text-white dark:bg-zinc-900 ${className}`}>
      <div className="flex shrink-0 items-end px-3 pt-2">
        <Mascot mood={mood} size={56} />
      </div>
      <div className="min-w-0 py-3 pr-5 text-[15px] leading-snug">
        <span className="label mb-1 block text-track">{title ?? 'Kata Coach Dru'}</span>
        {children}
      </div>
    </aside>
  );
}
