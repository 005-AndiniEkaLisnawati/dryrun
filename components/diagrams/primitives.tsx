'use client';

import { useRef, type ReactNode } from 'react';
import { MessageCircleQuestionMark, RotateCcw, StepBack, StepForward } from 'lucide-react';
import { askDru } from '@/lib/dru-ai';

export function Figure({ title, badge, children, caption }: { title: string; badge?: ReactNode; children: ReactNode; caption?: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <figure ref={ref} className="rounded-lg border border-zinc-200 bg-zinc-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
      <figcaption className="mb-3 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-500">{title}</span>
        {badge}
        <button
          type="button"
          // innerText = keadaan diagram SAAT INI (mis. langkah event loop yang sedang tampil)
          onClick={() => askDru({ context: { label: title, text: ref.current?.innerText ?? title } })}
          className="ml-auto flex items-center gap-1 border-2 border-ink bg-white px-2 py-0.5 text-[12px] font-bold uppercase hover:bg-ink hover:text-white dark:border-zinc-200 dark:bg-zinc-950 dark:hover:bg-white dark:hover:text-ink"
        >
          <MessageCircleQuestionMark className="size-3.5" /> Tanya Dru
        </button>
      </figcaption>
      {children}
      {caption && <p className="mt-3 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">{caption}</p>}
    </figure>
  );
}

export function WarnBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-amber-400 bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:border-amber-500/60 dark:bg-amber-500/15 dark:text-amber-300">
      ⚠️ {children}
    </span>
  );
}

export function Lane({ label, items, tone = 'zinc', empty = 'kosong' }: { label: string; items: string[]; tone?: Tone; empty?: string }) {
  return (
    <div className="flex min-w-0 flex-col rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className={`border-b border-zinc-200 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider dark:border-zinc-800 ${TONE_TEXT[tone]}`}>{label}</div>
      <div className="flex min-h-[84px] flex-col-reverse gap-1 p-1.5">
        {items.length === 0 && <span className="m-auto text-[11px] italic text-zinc-400">{empty}</span>}
        {items.map((it, i) => (
          <div key={`${it}-${i}`} className={`truncate rounded px-1.5 py-1 font-mono text-[11px] ${TONE_BG[tone]}`} title={it}>
            {it}
          </div>
        ))}
      </div>
    </div>
  );
}

export type Tone = 'zinc' | 'blue' | 'violet' | 'amber' | 'green' | 'red';

export const TONE_BG: Record<Tone, string> = {
  zinc: 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200',
  blue: 'bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-200',
  violet: 'bg-violet-100 text-violet-900 dark:bg-violet-500/15 dark:text-violet-200',
  amber: 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200',
  green: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200',
  red: 'bg-red-100 text-red-900 dark:bg-red-500/15 dark:text-red-200',
};

export const TONE_TEXT: Record<Tone, string> = {
  zinc: 'text-zinc-500',
  blue: 'text-sky-600 dark:text-sky-400',
  violet: 'text-violet-600 dark:text-violet-400',
  amber: 'text-amber-600 dark:text-amber-400',
  green: 'text-emerald-600 dark:text-emerald-400',
  red: 'text-red-600 dark:text-red-400',
};

export function StepControls({ step, total, onChange }: { step: number; total: number; onChange: (s: number) => void }) {
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" className="btn px-2 py-1" onClick={() => onChange(0)} aria-label="Ulang dari awal">
        <RotateCcw className="size-3.5" />
      </button>
      <button type="button" className="btn px-2 py-1" disabled={step === 0} onClick={() => onChange(step - 1)} aria-label="Langkah sebelumnya">
        <StepBack className="size-3.5" />
      </button>
      <button type="button" className="btn-primary px-2.5 py-1" disabled={step === total - 1} onClick={() => onChange(step + 1)}>
        Next <StepForward className="size-3.5" />
      </button>
      <span className="ml-1 font-mono text-[11px] tabular-nums text-zinc-500">
        {step + 1}/{total}
      </span>
    </div>
  );
}

export function Pill({ children, tone = 'zinc', mono = true }: { children: ReactNode; tone?: Tone; mono?: boolean }) {
  return <span className={`inline-block rounded-md px-2 py-1 text-[12px] ${mono ? 'font-mono' : ''} ${TONE_BG[tone]}`}>{children}</span>;
}

export function Arrow({ className = '' }: { className?: string }) {
  return <span className={`select-none text-zinc-400 ${className}`} aria-hidden>→</span>;
}
