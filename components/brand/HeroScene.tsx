import { Brain, CheckCircle2, CodeXml, Timer } from 'lucide-react';
import { Mascot } from './Mascot';

/** Ilustrasi hero: Dru di tengah orbit, dikelilingi kartu-kartu "materi" yang melayang. */
export function HeroScene({ questionCount }: { questionCount: number }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[22rem] select-none" aria-hidden="true">
      {/* latar blob + orbit */}
      <div className="absolute inset-[8%] rounded-full bg-gradient-to-br from-indigo-200 via-violet-100 to-rose-100 blur-[2px] dark:from-indigo-500/25 dark:via-violet-500/15 dark:to-rose-500/15" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full text-indigo-300 dark:text-indigo-500/40">
        <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="0.4" strokeDasharray="1.2 2.4" />
        <circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" strokeWidth="0.3" strokeDasharray="0.8 2" className="hero-orbit" />
        <circle cx="86" cy="50" r="1.4" fill="#fb7185" className="hero-orbit" />
      </svg>

      <div className="absolute inset-0 grid place-items-center">
        <Mascot mood="happy" size={190} className="text-indigo-950 drop-shadow-xl dark:text-black" />
      </div>

      <FloatChip className="left-0 top-[14%]" delay="0s">
        <span className="grid size-7 place-items-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
          <CheckCircle2 className="size-4" />
        </span>
        <span>
          <b className="block text-sm leading-none">{questionCount} soal</b>
          <span className="text-[11px] text-zinc-500">siap dilatih</span>
        </span>
      </FloatChip>

      <FloatChip className="right-0 top-[6%]" delay="-1.5s">
        <span className="grid size-7 place-items-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
          <CodeXml className="size-4" />
        </span>
        <code className="font-mono text-xs text-zinc-600 dark:text-zinc-300">{'() => ✓'}</code>
      </FloatChip>

      <FloatChip className="bottom-[14%] right-[-2%]" delay="-3s">
        <span className="grid size-7 place-items-center rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
          <Timer className="size-4" />
        </span>
        <span className="flex gap-1">
          {['A', 'B', 'C', 'D'].map(l => (
            <span
              key={l}
              className={`grid size-5 place-items-center rounded font-mono text-[10px] ${
                l === 'C' ? 'bg-indigo-600 text-white' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800'
              }`}
            >
              {l}
            </span>
          ))}
        </span>
      </FloatChip>

      <FloatChip className="bottom-[4%] left-[6%]" delay="-4.5s">
        <span className="grid size-7 place-items-center rounded-lg bg-rose-100 text-rose-500 dark:bg-rose-500/15 dark:text-rose-300">
          <Brain className="size-4" />
        </span>
        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
          <span className="block h-full w-[85%] rounded-full bg-gradient-to-r from-indigo-500 to-rose-400" />
        </span>
      </FloatChip>
    </div>
  );
}

function FloatChip({ children, className, delay }: { children: React.ReactNode; className: string; delay: string }) {
  return (
    <div
      className={`hero-float absolute flex items-center gap-2 rounded-xl border border-white/70 bg-white/90 px-2.5 py-2 shadow-lg shadow-indigo-900/5 backdrop-blur dark:border-zinc-700/60 dark:bg-zinc-900/85 ${className}`}
      style={{ animationDelay: delay }}
    >
      {children}
    </div>
  );
}
