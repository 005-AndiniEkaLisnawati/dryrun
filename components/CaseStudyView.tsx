'use client';

import { ChevronRight, ListChecks } from 'lucide-react';
import type { CaseStudyParse } from '@/lib/parse-content';
import { useStored } from '@/lib/storage';
import { Markdown } from '@/components/ui/Markdown';
import { DruTip } from '@/components/brand/DruTip';

const EMPTY: number[] = [];

export function CaseStudyView({ data }: { data: CaseStudyParse }) {
  const [checked, setChecked] = useStored<number[]>('dryrun.case.checklist', EMPTY);
  const done = checked.filter(i => i < data.checklist.length).length;
  const pct = data.checklist.length ? Math.round((done / data.checklist.length) * 100) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{data.title.replace(/^\d+\s*[—–-]\s*/, '')}</h1>
          {data.intro && <Markdown className="mt-2 text-sm">{data.intro}</Markdown>}
        </div>

        <DruTip mood="thinking" title="Tips Dru:">
          Pura-pura ini soal sungguhan. Tulis rencanamu dulu, centang checklist penilai, baru buka jawaban referensi.
        </DruTip>

        <section className="panel p-5">
          <h2 className="mb-3 font-mono text-[11px] uppercase tracking-wider text-zinc-500">Skenario soal</h2>
          <Markdown>{data.scenario}</Markdown>
        </section>

        <section className="space-y-2">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">Contoh jawaban referensi</h2>
            <span className="text-xs text-zinc-500">Coba kerjakan sendiri dulu, baru buka ↓</span>
          </div>
          {data.answerIntro && <Markdown className="text-sm">{data.answerIntro}</Markdown>}
          {data.snippets.map(s => (
            <details key={s.title} className="group panel overflow-hidden">
              <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3">
                <ChevronRight className="size-4 shrink-0 transition group-open:rotate-90" />
                <code className="font-mono text-[13px] font-medium">{s.title}</code>
                {s.description && <span className="truncate text-sm text-zinc-500">· {s.description}</span>}
              </summary>
              <div className="border-t border-zinc-200 px-4 pb-3 dark:border-zinc-800">
                <Markdown className="text-sm">{s.body}</Markdown>
              </div>
            </details>
          ))}
        </section>
      </div>

      <aside>
        <div className="panel sticky top-28 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <ListChecks className="size-4" /> Checklist penilai
          </div>
          <div className="mb-3 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
            </div>
            <span className="font-mono text-xs tabular-nums text-zinc-500">
              {done}/{data.checklist.length}
            </span>
          </div>
          <ul className="space-y-1.5">
            {data.checklist.map((item, i) => {
              const on = checked.includes(i);
              return (
                <li key={item}>
                  <label className="flex cursor-pointer items-start gap-2 rounded px-1 py-0.5 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-900">
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => setChecked(c => (on ? c.filter(x => x !== i) : [...c, i]))}
                      className="mt-1 accent-emerald-600"
                    />
                    <span className={on ? 'text-zinc-400 line-through' : ''}>
                      <Markdown className="text-sm">{item}</Markdown>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          {done > 0 && (
            <button type="button" className="mt-3 text-xs text-zinc-500 underline" onClick={() => setChecked([])}>
              Reset checklist
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
