'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight, ChevronRight, Lightbulb, MessageCircleQuestionMark, TriangleExclamationPoint, Zap } from 'lucide-react';
import type { CheatGroup, MdSection } from '@/lib/parse-content';
import type { TopicId } from '@/lib/topics';
import { useStored } from '@/lib/storage';
import { Markdown } from '@/components/ui/Markdown';
import { ClosureReferenceDiagram, EventLoopDiagram } from '@/components/diagrams/JsDiagrams';
import { UtilityTypesDiagram } from '@/components/diagrams/TsDiagrams';
import { HooksTable, RenderCycleDiagram } from '@/components/diagrams/ReactDiagrams';
import { FetchCachingToggle, MiddlewareToProxy, ParamsPromiseFlow, ServerClientBoundary } from '@/components/diagrams/NextDiagrams';
import { RequestResponseDiagram, StatusCodeGrid, TokenLifecycle } from '@/components/diagrams/ApiDiagrams';
import { BoxModelDiagram, FlexPlayground, GitBranchGraph, ScrumCycle, TestingPyramid } from '@/components/diagrams/CssDiagrams';
import { DruTip } from '@/components/brand/DruTip';
import { askDru } from '@/lib/dru-ai';

export interface TopicCardData {
  id: TopicId;
  title: string;
  hooks: string[];
  traps: string[];
  groups: CheatGroup[];
  deep: MdSection[];
}

/** sprint: true = tetap tampil di Mode Sprint 30 Menit */
const DIAGRAMS: Record<TopicId, { node: ReactNode; sprint: boolean }[]> = {
  js: [
    { node: <EventLoopDiagram key="el" />, sprint: true },
    { node: <ClosureReferenceDiagram key="cr" />, sprint: false },
  ],
  ts: [{ node: <UtilityTypesDiagram key="ut" />, sprint: true }],
  react: [
    { node: <RenderCycleDiagram key="rc" />, sprint: true },
    { node: <HooksTable key="ht" />, sprint: false },
  ],
  next: [
    { node: <ServerClientBoundary key="sc" />, sprint: true },
    { node: <ParamsPromiseFlow key="pp" />, sprint: true },
    { node: <FetchCachingToggle key="fc" />, sprint: true },
    { node: <MiddlewareToProxy key="mp" />, sprint: true },
  ],
  api: [
    { node: <RequestResponseDiagram key="rr" />, sprint: false },
    { node: <StatusCodeGrid key="sg" />, sprint: true },
    { node: <TokenLifecycle key="tl" />, sprint: true },
  ],
  css: [
    { node: <FlexPlayground key="fp" />, sprint: true },
    { node: <BoxModelDiagram key="bm" />, sprint: true },
    { node: <TestingPyramid key="tp" />, sprint: false },
    { node: <GitBranchGraph key="gb" />, sprint: true },
    { node: <ScrumCycle key="sc2" />, sprint: false },
  ],
};

export function CheatSheetView({ intro, tips, cards, extras }: { intro: string; tips: string | null; cards: TopicCardData[]; extras: MdSection[] }) {
  const [sprint, setSprint] = useStored<boolean>('dryrun.sprint', false);

  return (
    <div className="grid gap-8 lg:grid-cols-[200px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav className="sticky top-28 space-y-1 text-sm" aria-label="Daftar topik">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">Topik</div>
          {cards.map((c, i) => (
            <a key={c.id} href={`#${c.id}`} className="flex items-center gap-2 rounded px-2 py-1 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white">
              <span className="font-mono text-[11px] text-zinc-400">{String(i + 1).padStart(2, '0')}</span>
              {c.title}
            </a>
          ))}
          <Link href="/quiz" className="btn-primary mt-4 w-full">
            Mulai Kuis <ArrowRight className="size-4" />
          </Link>
        </nav>
      </aside>

      <div className="min-w-0 space-y-8">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl sm:text-5xl">Visual Cheat Sheet</h1>
            <p className="mt-1 max-w-2xl text-sm text-zinc-500">
              Pahami lewat diagram, ingat lewat memory hook, hindari jebakan. {intro && <span className="text-zinc-400">{intro.replace(/[*`]/g, '')}</span>}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={sprint}
              onClick={() => setSprint(!sprint)}
              className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium transition ${
                sprint
                  ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-500/60 dark:bg-amber-500/15 dark:text-amber-200'
                  : 'border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <Zap className="size-4" />
              Mode Sprint 30 Menit
              <span className={`relative h-4 w-7 rounded-full transition ${sprint ? 'bg-amber-500' : 'bg-zinc-300 dark:bg-zinc-700'}`}>
                <span className={`absolute top-0.5 size-3 rounded-full bg-white transition-all ${sprint ? 'left-3.5' : 'left-0.5'}`} />
              </span>
            </button>
            <Link href="/quiz" className="btn-primary">
              Mulai Kuis Sekarang <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
        <DruTip mood={sprint ? 'cheer' : 'thinking'} title={sprint ? 'Mode Sprint aktif!' : 'Catatan Dru'}>
          {sprint
            ? 'Fokus ke memory hook dan jebakan saja. Sisanya bisa dibaca setelah kuis.'
            : 'Baca diagram dulu, hafalkan memory hook, lalu cek bagian jebakan. Waktu mepet? Nyalakan Mode Sprint.'}
        </DruTip>

        {sprint && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
            <b>Mode Sprint aktif:</b> hanya diagram inti, poin cheat sheet, memory hook, dan jebakan. Pendalaman & diagram tambahan disembunyikan. Sekitar 5 menit per topik.
          </div>
        )}

        {tips && !sprint && (
          <details className="panel group p-4">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium">
              <ChevronRight className="size-4 transition group-open:rotate-90" /> Tips saat assessment (dari README)
            </summary>
            <Markdown className="mt-3">{tips}</Markdown>
          </details>
        )}

        {cards.map((c, i) => (
          <TopicCard key={c.id} card={c} index={i} sprint={sprint} />
        ))}

        {!sprint &&
          extras.map(e => (
            <section key={e.title} className="panel p-5">
              <h2 className="mb-2 text-lg font-semibold">{e.title}</h2>
              <Markdown>{e.body}</Markdown>
            </section>
          ))}

        <div className="panel flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <div className="font-semibold">Sudah baca semua?</div>
            <div className="text-sm text-zinc-500">Uji ingatanmu sekarang, selagi masih segar.</div>
          </div>
          <Link href="/quiz" className="btn-primary">
            Mulai Kuis Sekarang <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function TopicCard({ card, index, sprint }: { card: TopicCardData; index: number; sprint: boolean }) {
  const diagrams = DIAGRAMS[card.id].filter(d => !sprint || d.sprint);
  return (
    <section id={card.id} className="panel overflow-hidden">
      <header className="flex items-center gap-3 border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
        <span className="font-mono text-xs text-zinc-400">{String(index + 1).padStart(2, '0')}</span>
        <h2 className="text-lg font-semibold tracking-tight">{card.title}</h2>
      </header>
      <div className="space-y-4 p-5">
        <div className="space-y-4">{diagrams.map(d => d.node)}</div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div className="space-y-4">
            {card.groups.map(g => (
              <div key={g.name}>
                {card.groups.length > 1 && <h3 className="mb-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500">{g.name}</h3>}
                <Markdown className="text-[14px]">{g.body}</Markdown>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-900 dark:text-indigo-200">
                <Lightbulb className="size-4" /> Memory Hook / Jembatan Keledai
              </div>
              <ul className="space-y-2">
                {card.hooks.map(h => (
                  <li key={h}>
                    <Markdown className="text-[13.5px]">{h}</Markdown>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-red-200 bg-red-50/70 p-4 dark:border-red-500/30 dark:bg-red-500/10">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-red-900 dark:text-red-200">
                <TriangleExclamationPoint className="size-4" /> Jangan Tertukar (Common Traps)
              </div>
              <ul className="space-y-1.5">
                {card.traps.map(t => (
                  <li key={t} className="flex gap-2">
                    <span className="text-red-500">✗</span>
                    <Markdown className="text-[13.5px]">{t}</Markdown>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {!sprint &&
          card.deep.map(d => (
            <details key={d.title} className="group rounded-lg border border-zinc-200 dark:border-zinc-800">
              <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-sm font-medium">
                <ChevronRight className="size-4 transition group-open:rotate-90" /> Pendalaman: {d.title.replace(/^\d+\.\s*/, '')}
              </summary>
              <div className="border-t border-zinc-200 px-4 py-3 dark:border-zinc-800">
                <Markdown className="text-[14px]">{d.body}</Markdown>
              </div>
            </details>
          ))}

        <div className="flex flex-wrap justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={() =>
              askDru({
                context: {
                  label: card.title,
                  text: [...card.groups.map(g => `${g.name}\n${g.body}`), 'Memory hook:', ...card.hooks, 'Jebakan:', ...card.traps].join('\n'),
                },
              })
            }
            className="btn mr-auto"
          >
            <MessageCircleQuestionMark className="size-4" /> Tanya Dru topik ini
          </button>
          <Link href={`/quiz?topic=${card.id}`} className="btn">
            Kuis topik ini saja
          </Link>
          <Link href="/quiz" className="btn-primary">
            Mulai Kuis Sekarang <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
