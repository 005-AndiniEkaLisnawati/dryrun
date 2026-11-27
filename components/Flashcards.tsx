'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Eye } from 'lucide-react';
import { keyPoints, type EnglishParse } from '@/lib/parse-content';
import { useStored } from '@/lib/storage';
import { Markdown } from '@/components/ui/Markdown';
import { DruTip } from '@/components/brand/DruTip';

const EMPTY_IDS: number[] = [];
const EMPTY_NOTES: Record<string, string> = {};

export function Flashcards({ data }: { data: EnglishParse }) {
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [mastered, setMastered] = useStored<number[]>('dryrun.english.mastered', EMPTY_IDS);
  const [notes, setNotes] = useStored<Record<string, string>>('dryrun.english.notes', EMPTY_NOTES);
  const card = data.cards[idx];
  const isMastered = mastered.includes(card.id);

  const go = (i: number) => {
    setIdx((i + data.cards.length) % data.cards.length);
    setRevealed(false);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">English Interview: Flashcards</h1>
        {data.intro && <Markdown className="mt-2 text-sm">{data.intro}</Markdown>}
      </div>

      <DruTip title="Tips Dru:">
        Jawab dulu sebelum membuka contoh. Yang dinilai kejelasan, bukan grammar sempurna. Tandai kartu sebagai lancar kalau sudah bisa menjawab tanpa mengintip.
      </DruTip>

      <div className="flex flex-wrap gap-1.5">
        {data.cards.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={() => go(i)}
            className={`size-8 rounded-md border font-mono text-xs ${
              i === idx
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : mastered.includes(c.id)
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300'
                  : 'border-zinc-200 dark:border-zinc-800'
            }`}
            aria-label={`Kartu ${c.id}`}
          >
            {c.id}
          </button>
        ))}
        <span className="ml-auto self-center font-mono text-xs text-zinc-500">
          {mastered.length}/{data.cards.length} lancar
        </span>
      </div>

      <article className="panel p-6">
        <div className="mb-1 font-mono text-xs text-zinc-500">
          Question {card.id}
          {card.note && <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">{card.note}</span>}
        </div>
        <h2 className="text-xl font-semibold tracking-tight">{card.question}</h2>

        <label className="mt-5 block">
          <span className="mb-1 block text-xs text-zinc-500">Latih jawabanmu (ucapkan keras-keras, catat poin pentingnya di sini):</span>
          <textarea
            className="field min-h-24"
            value={notes[card.id] ?? ''}
            onChange={e => setNotes(n => ({ ...n, [card.id]: e.target.value }))}
            placeholder="I'm a frontend developer who…"
          />
        </label>

        {!revealed ? (
          <button type="button" className="btn-primary mt-4" onClick={() => setRevealed(true)}>
            <Eye className="size-4" /> Lihat Poin Kunci & Contoh Jawaban
          </button>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
              <div className="mb-2 text-sm font-semibold text-indigo-900 dark:text-indigo-200">Poin kunci</div>
              <ol className="list-decimal space-y-1.5 pl-5 text-sm">
                {keyPoints(card.answer).map(p => (
                  <li key={p}>
                    <Markdown className="text-sm">{p}</Markdown>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="mb-2 text-sm font-semibold">Contoh jawaban</div>
              <Markdown className="text-sm">{card.answer}</Markdown>
              <p className="mt-2 text-xs text-zinc-500">Ganti bagian [...] dengan pengalamanmu yang asli. Hafalkan strukturnya, bukan kata per kata.</p>
            </div>
          </div>
        )}
      </article>

      <div className="flex items-center justify-between">
        <button type="button" className="btn" onClick={() => go(idx - 1)}>
          <ArrowLeft className="size-4" /> Sebelumnya
        </button>
        <button
          type="button"
          className={isMastered ? 'btn border-emerald-400 text-emerald-700 dark:text-emerald-300' : 'btn'}
          onClick={() => setMastered(m => (isMastered ? m.filter(x => x !== card.id) : [...m, card.id]))}
        >
          <Check className="size-4" /> {isMastered ? 'Sudah lancar' : 'Tandai lancar'}
        </button>
        <button type="button" className="btn-primary" onClick={() => go(idx + 1)}>
          Berikutnya <ArrowRight className="size-4" />
        </button>
      </div>

      {data.extras.map(e => (
        <section key={e.title} className="panel p-5">
          <h2 className="mb-2 font-semibold">{e.title}</h2>
          <Markdown className="text-sm">{e.body}</Markdown>
        </section>
      ))}
    </div>
  );
}
