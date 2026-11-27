'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CircleCheck,
  CircleX,
  Download,
  Layers,
  MessageCircleQuestionMark,
  RotateCcw,
  Target,
  Zap,
} from 'lucide-react';
import { parseQuiz, type OptionKey, type Question } from '@/lib/parse-quiz';
import { Mascot } from '@/components/brand/Mascot';
import { scoreByTopic, shuffle, stratifiedSample } from '@/lib/quiz-logic';
import { downloadText, fileSlug, toStandardMarkdown } from '@/lib/standard-md';
import { useSessions, useStored } from '@/lib/storage';
import { TOPIC_BY_ID, type TopicId } from '@/lib/topics';
import { Markdown } from '@/components/ui/Markdown';
import { DruTip } from '@/components/brand/DruTip';
import { askDru } from '@/lib/dru-ai';

/** Buka Coach Dru dengan soal, opsi, kunci, jawaban user, dan pembahasan sebagai konteks. */
function askDruAbout(q: Question, chosen: string | undefined) {
  const wrong = chosen && chosen !== q.answer;
  askDru({
    context: {
      label: `Soal kuis #${q.id}`,
      text: [
        `Soal: ${q.prompt}`,
        ...q.options.map(o => `${o.key}. ${o.text}`),
        `Kunci jawaban: ${q.answer ?? '?'}`,
        `Jawaban user: ${chosen ?? '(dilewati)'}${chosen ? (wrong ? ' (salah)' : ' (benar)') : ''}`,
        `Pembahasan: ${q.explanation || '-'}`,
      ].join('\n'),
      suggestions: [
        wrong ? `Kenapa ${chosen} salah dan ${q.answer} benar?` : `Kenapa jawabannya ${q.answer}?`,
        'Jelaskan konsep di balik soal ini pelan-pelan',
        'Kasih 1 soal mirip untuk latihan',
      ],
    },
  });
}

function AskDruButton({ q, chosen }: { q: Question; chosen: string | undefined }) {
  return (
    <button type="button" onClick={() => askDruAbout(q, chosen)} className="btn mt-3 px-3 py-1.5 text-sm">
      <MessageCircleQuestionMark className="size-4" /> Masih bingung? Tanya Dru
    </button>
  );
}

interface QuizSet {
  id: string;
  title: string;
  questions: Question[];
  warnings: string[];
  custom: boolean;
  cheatSheet: string;
  position?: string;
  qualifications?: string;
}

type Run = { order: number[]; idx: number; answers: Record<number, OptionKey>; label: string };
type Phase = { kind: 'setup' } | { kind: 'run'; run: Run } | { kind: 'done'; run: Run };

const SPRINT_SIZE = 15;
const EMPTY_BOOKMARKS: number[] = [];

export function QuizApp({
  local,
  localCheatSheet,
  sessionId,
  initialTopic,
}: {
  local: { id: string; title: string; questions: Question[]; warnings: string[]; source: 'local' | 'example' };
  localCheatSheet: string;
  sessionId: string | null;
  initialTopic: string | null;
}) {
  const router = useRouter();
  const [sessions] = useSessions();
  const session = sessionId ? sessions.find(s => s.id === sessionId) : undefined;

  const set: QuizSet | null = useMemo(() => {
    if (!sessionId) return { ...local, custom: false, cheatSheet: localCheatSheet };
    if (!session) return null;
    const parsed = parseQuiz(session.markdown);
    const cheat = /##\s+Cheat Sheet\s*\n([\s\S]*?)(?=\n##\s+(?!#)|$)/i.exec(session.markdown)?.[1] ?? '';
    return {
      id: session.id,
      title: session.position || 'Sesi custom',
      questions: parsed.questions,
      warnings: parsed.warnings,
      custom: true,
      cheatSheet: cheat.trim(),
      position: session.position,
      qualifications: session.qualifications,
    };
  }, [sessionId, session, local, localCheatSheet]);

  if (!set) {
    return (
      <div className="panel mx-auto max-w-lg p-6 text-center">
        <p className="text-sm text-zinc-500">Sesi tidak ditemukan di browser ini (sesi custom disimpan di localStorage).</p>
        <div className="mt-4 flex justify-center gap-2">
          <Link href="/quiz" className="btn">
            Pakai materi lokal
          </Link>
          <Link href="/session" className="btn-primary">
            Buat sesi baru
          </Link>
        </div>
      </div>
    );
  }

  return (
    <QuizRunner
      key={set.id}
      set={set}
      initialTopic={initialTopic}
      sessions={sessions.map(s => ({ id: s.id, title: s.position }))}
      onSwitch={id => router.push(id === local.id ? '/quiz' : `/quiz?session=${id}`)}
      localMeta={{ id: local.id, title: local.title, source: local.source }}
    />
  );
}

function topicLabelFor(set: QuizSet, q: Question) {
  if (!set.custom && q.topicKey in TOPIC_BY_ID) return TOPIC_BY_ID[q.topicKey as TopicId].short;
  return q.section;
}

function QuizRunner({
  set,
  initialTopic,
  sessions,
  onSwitch,
  localMeta,
}: {
  set: QuizSet;
  initialTopic: string | null;
  sessions: { id: string; title: string }[];
  onSwitch: (id: string) => void;
  localMeta: { id: string; title: string; source: 'local' | 'example' };
}) {
  const [phase, setPhase] = useState<Phase>({ kind: 'setup' });
  const [bookmarks, setBookmarks] = useStored<number[]>(`dryrun.bookmarks.${set.id}`, EMPTY_BOOKMARKS);
  const byId = useMemo(() => new Map(set.questions.map(q => [q.id, q])), [set.questions]);
  const label = (q: Question) => topicLabelFor(set, q);

  const topics = useMemo(() => {
    const m = new Map<string, { key: string; label: string; count: number }>();
    for (const q of set.questions) {
      const t = m.get(q.topicKey) ?? { key: q.topicKey, label: topicLabelFor(set, q), count: 0 };
      t.count++;
      m.set(q.topicKey, t);
    }
    return [...m.values()];
  }, [set]);

  const [selectedTopics, setSelectedTopics] = useState<string[]>(() =>
    initialTopic && topics.some(t => t.key === initialTopic) ? [initialTopic] : [],
  );
  const [shuffleFull, setShuffleFull] = useState(false);

  function start(order: number[], runLabel: string) {
    if (order.length === 0) return;
    setPhase({ kind: 'run', run: { order, idx: 0, answers: {}, label: runLabel } });
    window.scrollTo({ top: 0 });
  }

  function toggleBookmark(id: number) {
    setBookmarks(b => (b.includes(id) ? b.filter(x => x !== id) : [...b, id]));
  }

  if (phase.kind === 'setup') {
    const pool = selectedTopics.length ? set.questions.filter(q => selectedTopics.includes(q.topicKey)) : set.questions;
    const validBookmarks = bookmarks.filter(id => byId.has(id));
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-4xl sm:text-5xl">Kuis Pilihan Ganda</h1>
            <p className="mt-1 text-sm text-zinc-500">
              {set.questions.length} soal · {topics.length} topik · feedback instan dan pembahasan di setiap soal
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              className="field w-auto py-1.5"
              value={set.id}
              onChange={e => onSwitch(e.target.value)}
              aria-label="Pilih set soal"
            >
              <option value={localMeta.id}>{localMeta.title}</option>
              {sessions.map(s => (
                <option key={s.id} value={s.id}>
                  Sesi: {s.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn"
              onClick={() =>
                downloadText(
                  `${fileSlug(set.title)}.md`,
                  toStandardMarkdown({ title: set.title, position: set.position, qualifications: set.qualifications, cheatSheet: set.cheatSheet, questions: set.questions }),
                )
              }
            >
              <Download className="size-4" /> Export .md
            </button>
          </div>
        </div>
        <DruTip>
          Mulai dari Sprint 15 soal untuk pemanasan. Target ≥85%. Soal yang ragu, tandai pakai bookmark biar bisa diulang.
        </DruTip>

        {localMeta.source === 'example' && !set.custom && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
            Folder <code className="font-mono">content/</code> tidak ditemukan, jadi yang dipakai adalah contoh bawaan dari <code className="font-mono">examples/</code>.
          </div>
        )}
        {set.warnings.length > 0 && (
          <details className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200">
            <summary className="cursor-pointer">{set.warnings.length} peringatan dari parser</summary>
            <ul className="mt-2 list-disc pl-5">
              {set.warnings.map(w => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </details>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => start(stratifiedSample(set.questions, SPRINT_SIZE), `Sprint ${Math.min(SPRINT_SIZE, set.questions.length)} soal`)}
            className="panel group p-5 text-left transition hover:border-zinc-400 dark:hover:border-zinc-600"
          >
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Zap className="size-4 text-amber-500" /> Sprint {Math.min(SPRINT_SIZE, set.questions.length)} Soal
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">Rekomendasi</span>
            </div>
            <p className="mt-1 text-sm text-zinc-500">Acak, mewakili semua topik (minimal 1 soal per topik). Sekitar 15 menit.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium group-hover:underline">
              Mulai <ArrowRight className="size-4" />
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              const ids = pool.map(q => q.id);
              start(shuffleFull ? shuffle(ids) : ids, selectedTopics.length ? `Topik: ${topics.filter(t => selectedTopics.includes(t.key)).map(t => t.label).join(', ')}` : `Full ${ids.length} soal`);
            }}
            className="panel group p-5 text-left transition hover:border-zinc-400 dark:hover:border-zinc-600"
          >
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Layers className="size-4" /> {selectedTopics.length ? `Topik terpilih (${pool.length} soal)` : `Full ${set.questions.length} Soal`}
            </div>
            <p className="mt-1 text-sm text-zinc-500">Semua soal, atau hanya topik yang dipilih di bawah.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium group-hover:underline">
              Mulai <ArrowRight className="size-4" />
            </span>
          </button>
        </div>

        <div className="panel p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium">Filter topik (untuk mode Full)</span>
            {selectedTopics.length > 0 && (
              <button type="button" className="text-xs text-zinc-500 underline" onClick={() => setSelectedTopics([])}>
                reset
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {topics.map(t => {
              const on = selectedTopics.includes(t.key);
              return (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSelectedTopics(s => (on ? s.filter(x => x !== t.key) : [...s, t.key]))}
                  className={`rounded-md border px-2.5 py-1 text-sm ${
                    on ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900' : 'border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  {t.label} <span className="font-mono text-xs opacity-60">{t.count}</span>
                </button>
              );
            })}
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <input type="checkbox" checked={shuffleFull} onChange={e => setShuffleFull(e.target.checked)} className="accent-zinc-900 dark:accent-white" />
            Acak urutan soal
          </label>
        </div>

        {validBookmarks.length > 0 && (
          <div className="panel flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-2 text-sm">
              <BookmarkCheck className="size-4 text-indigo-500" /> {validBookmarks.length} soal di-bookmark
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn" onClick={() => setBookmarks([])}>
                Hapus semua
              </button>
              <button type="button" className="btn-primary" onClick={() => start(validBookmarks, 'Soal bookmark')}>
                Latihan bookmark
              </button>
            </div>
          </div>
        )}

        <p className="text-center text-xs text-zinc-500">
          Shortcut: <kbd className="kbd">A</kbd>–<kbd className="kbd">D</kbd> / <kbd className="kbd">1</kbd>–<kbd className="kbd">4</kbd> jawab · <kbd className="kbd">Enter</kbd>{' '}
          lanjut · <kbd className="kbd">←</kbd> kembali · <kbd className="kbd">B</kbd> bookmark
        </p>
      </div>
    );
  }

  if (phase.kind === 'run') {
    return (
      <QuestionView
        set={set}
        run={phase.run}
        byId={byId}
        label={label}
        bookmarks={bookmarks}
        onBookmark={toggleBookmark}
        onChange={run => setPhase({ kind: 'run', run })}
        onFinish={run => {
          setPhase({ kind: 'done', run });
          window.scrollTo({ top: 0 });
        }}
        onExit={() => setPhase({ kind: 'setup' })}
      />
    );
  }

  return (
    <Results
      set={set}
      run={phase.run}
      byId={byId}
      label={label}
      bookmarks={bookmarks.filter(id => byId.has(id))}
      onRestart={(order, l) => start(order, l)}
      onSetup={() => setPhase({ kind: 'setup' })}
    />
  );
}

function QuestionView({
  set,
  run,
  byId,
  label,
  bookmarks,
  onBookmark,
  onChange,
  onFinish,
  onExit,
}: {
  set: QuizSet;
  run: Run;
  byId: Map<number, Question>;
  label: (q: Question) => string;
  bookmarks: number[];
  onBookmark: (id: number) => void;
  onChange: (r: Run) => void;
  onFinish: (r: Run) => void;
  onExit: () => void;
}) {
  const q = byId.get(run.order[run.idx])!;
  const chosen = run.answers[q.id];
  const answeredCount = Object.keys(run.answers).length;
  const correctCount = run.order.filter(id => run.answers[id] && run.answers[id] === byId.get(id)?.answer).length;
  const last = run.idx === run.order.length - 1;
  const marked = bookmarks.includes(q.id);

  const answer = (key: OptionKey) => {
    if (chosen) return;
    onChange({ ...run, answers: { ...run.answers, [q.id]: key } });
  };
  const next = () => (last ? onFinish(run) : onChange({ ...run, idx: run.idx + 1 }));
  const prev = () => run.idx > 0 && onChange({ ...run, idx: run.idx - 1 });

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.tagName === 'INPUT') return;
      const k = e.key.toUpperCase();
      const idx = ['1', '2', '3', '4', '5'].indexOf(k);
      const letter = idx >= 0 ? q.options[idx]?.key : q.options.find(o => o.key === k)?.key;
      if (letter && !chosen) {
        e.preventDefault();
        onChange({ ...run, answers: { ...run.answers, [q.id]: letter } });
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (last) onFinish(run);
        else onChange({ ...run, idx: run.idx + 1 });
      } else if (e.key === 'ArrowLeft' && run.idx > 0) {
        onChange({ ...run, idx: run.idx - 1 });
      } else if (k === 'B') {
        onBookmark(q.id);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [q, chosen, run, last, onChange, onFinish, onBookmark]);

  const correct = chosen && chosen === q.answer;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-3 text-sm">
        <button type="button" onClick={onExit} className="flex items-center gap-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
          <ArrowLeft className="size-4" /> {run.label}
        </button>
        <span className="font-mono text-xs tabular-nums text-zinc-500">
          ✓ {correctCount}/{answeredCount} benar
        </span>
      </div>
      <div className="mb-5 h-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className="h-full bg-zinc-900 transition-all dark:bg-white" style={{ width: `${((run.idx + 1) / run.order.length) * 100}%` }} />
      </div>

      <article className="panel p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-zinc-500">
              {run.idx + 1}/{run.order.length} · #{q.id}
            </span>
            <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium dark:bg-zinc-800">{label(q)}</span>
          </div>
          <button
            type="button"
            onClick={() => onBookmark(q.id)}
            aria-pressed={marked}
            className={`flex items-center gap-1 rounded px-2 py-1 text-xs ${marked ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'}`}
          >
            {marked ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
            {marked ? 'Ditandai' : 'Bookmark'}
          </button>
        </div>

        <Markdown className="text-base text-zinc-900 dark:text-zinc-100">{q.prompt}</Markdown>

        <div className="mt-5 space-y-2">
          {q.options.map(o => {
            const isAnswer = o.key === q.answer;
            const isChosen = o.key === chosen;
            const state = !chosen ? 'idle' : isAnswer ? 'correct' : isChosen ? 'wrong' : 'dim';
            return (
              <button
                key={o.key}
                type="button"
                disabled={Boolean(chosen)}
                onClick={() => answer(o.key)}
                className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition ${
                  state === 'idle'
                    ? 'border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-600 dark:hover:bg-zinc-900'
                    : state === 'correct'
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
                      : state === 'wrong'
                        ? 'border-red-500 bg-red-50 dark:bg-red-500/10'
                        : 'border-zinc-200 opacity-50 dark:border-zinc-800'
                }`}
              >
                <span
                  className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded font-mono text-xs font-semibold ${
                    state === 'correct' ? 'bg-emerald-500 text-white' : state === 'wrong' ? 'bg-red-500 text-white' : 'bg-zinc-100 dark:bg-zinc-800'
                  }`}
                >
                  {o.key}
                </span>
                <Markdown className="min-w-0 flex-1 text-[15px]">{o.text}</Markdown>
                {state === 'correct' && <CircleCheck className="size-5 shrink-0 text-emerald-500" />}
                {state === 'wrong' && <CircleX className="size-5 shrink-0 text-red-500" />}
              </button>
            );
          })}
        </div>

        {chosen && (
          <div
            className={`mt-5 rounded-lg border p-4 ${
              correct ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-500/40 dark:bg-emerald-500/5' : 'border-red-300 bg-red-50/60 dark:border-red-500/40 dark:bg-red-500/5'
            }`}
            role="status"
          >
            <div className={`mb-1 text-sm font-semibold ${correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`}>
              {correct ? 'Benar!' : `Kurang tepat. Jawaban yang benar: ${q.answer ?? '?'}`}
            </div>
            <Markdown className="text-[14px]">{q.explanation || '_Tidak ada pembahasan._'}</Markdown>
            {!set.custom && q.topicKey in TOPIC_BY_ID && (
              <Link href={`/cheatsheet#${q.topicKey}`} className="mt-2 inline-block text-xs text-zinc-500 underline">
                Baca ulang: {TOPIC_BY_ID[q.topicKey as TopicId].title}
              </Link>
            )}
            <div>
              <AskDruButton q={q} chosen={chosen} />
            </div>
          </div>
        )}
      </article>

      <div className="mt-4 flex items-center justify-between">
        <button type="button" className="btn" onClick={prev} disabled={run.idx === 0}>
          <ArrowLeft className="size-4" /> Sebelumnya
        </button>
        <button type="button" className="btn-primary" onClick={next}>
          {last ? 'Lihat hasil' : chosen ? 'Lanjut' : 'Lewati'} <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

function Results({
  set,
  run,
  byId,
  label,
  bookmarks,
  onRestart,
  onSetup,
}: {
  set: QuizSet;
  run: Run;
  byId: Map<number, Question>;
  label: (q: Question) => string;
  bookmarks: number[];
  onRestart: (order: number[], label: string) => void;
  onSetup: () => void;
}) {
  const total = run.order.length;
  const correctIds = run.order.filter(id => run.answers[id] === byId.get(id)?.answer);
  const wrongIds = run.order.filter(id => !correctIds.includes(id));
  const pct = Math.round((correctIds.length / total) * 100);
  const topics = scoreByTopic(set.questions, run.order, run.answers, label);
  const weak = topics.filter(t => t.correct / t.total < 0.8);
  const verdict = pct >= 85 ? 'Siap tempur. Pertahankan ritmenya.' : pct >= 70 ? 'Hampir! Perkuat topik yang lemah.' : 'Baca ulang cheat sheet, lalu coba lagi.';
  const stamp = pct >= 85 ? 'Lolos kualifikasi' : pct >= 70 ? 'Hampir' : 'Ulangi lap';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="panel relative overflow-hidden px-6 pb-7 pt-5 sm:px-10">
        <div className="flex items-baseline justify-between border-b-4 border-ink pb-2 dark:border-zinc-100">
          <span className="label text-ink dark:text-zinc-200">Hasil · {run.label}</span>
          <span className="label">Target ≥ 85%</span>
        </div>
        <div className="mt-6 grid items-center gap-6 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
          <Mascot mood={pct >= 85 ? 'cheer' : pct >= 70 ? 'happy' : 'oops'} size={96} />
          <div>
            <div className="display text-8xl tabular-nums sm:text-9xl">
              {correctIds.length}
              <span className="text-5xl text-zinc-400">/{total}</span>
            </div>
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">{verdict}</p>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <span className="display text-6xl tabular-nums text-track">{pct}%</span>
            <span className={`label px-2.5 py-1 text-white ${pct >= 85 ? 'bg-emerald-600' : pct >= 70 ? 'bg-ink dark:bg-zinc-700' : 'bg-track'}`}>{stamp}</span>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap gap-2">
          {wrongIds.length > 0 && (
            <button type="button" className="btn-primary" onClick={() => onRestart(wrongIds, 'Ulangi yang salah')}>
              <RotateCcw className="size-4" /> Ulangi {wrongIds.length} soal yang salah
            </button>
          )}
          {bookmarks.length > 0 && (
            <button type="button" className="btn" onClick={() => onRestart(bookmarks, 'Soal bookmark')}>
              <BookmarkCheck className="size-4" /> Latihan bookmark ({bookmarks.length})
            </button>
          )}
          <button type="button" className="btn" onClick={onSetup}>
            Kuis baru
          </button>
        </div>
      </div>

      <div className="panel p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <Target className="size-4" /> Skor per topik
        </h2>
        <div className="space-y-2.5">
          {topics.map(t => {
            const p = Math.round((t.correct / t.total) * 100);
            return (
              <div key={t.key} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm">
                <span className="truncate">{t.label}</span>
                <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div className={`h-full rounded-full ${p >= 80 ? 'bg-emerald-500' : p >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${p}%` }} />
                </div>
                <span className="font-mono text-xs tabular-nums text-zinc-500">
                  {t.correct}/{t.total}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {weak.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 dark:border-amber-500/40 dark:bg-amber-500/10">
          <h2 className="mb-2 text-sm font-semibold text-amber-900 dark:text-amber-200">Rekomendasi: baca ulang bagian ini (skor &lt; 80%)</h2>
          <ul className="space-y-1.5 text-sm">
            {weak.map(t => (
              <li key={t.key} className="flex flex-wrap items-center gap-2">
                <span>•</span>
                {!set.custom && t.key in TOPIC_BY_ID ? (
                  <Link href={`/cheatsheet#${t.key}`} className="font-medium underline">
                    Cheat Sheet → {TOPIC_BY_ID[t.key as TopicId].title}
                  </Link>
                ) : (
                  <Link href={`/session?id=${set.id}`} className="font-medium underline">
                    Cheat sheet sesi → {t.label}
                  </Link>
                )}
                <span className="text-amber-800/70 dark:text-amber-200/70">
                  ({t.correct}/{t.total} benar)
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {wrongIds.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">Review jawaban salah / dilewati</h2>
          {wrongIds.map(id => {
            const q = byId.get(id)!;
            const yours = run.answers[id];
            return (
              <details key={id} className="panel group p-4">
                <summary className="flex cursor-pointer list-none items-start gap-2 text-sm">
                  <CircleX className="mt-0.5 size-4 shrink-0 text-red-500" />
                  <span className="min-w-0 flex-1">
                    <span className="font-mono text-xs text-zinc-500">#{q.id} · {label(q)}</span>
                    <span className="block truncate">{q.prompt.split('\n')[0].replace(/[*`]/g, '')}</span>
                  </span>
                  <span className="shrink-0 font-mono text-xs">
                    <span className="text-red-500">{yours ?? '—'}</span> → <span className="text-emerald-600 dark:text-emerald-400">{q.answer}</span>
                  </span>
                </summary>
                <div className="mt-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                  <Markdown className="text-sm">{q.prompt}</Markdown>
                  <ul className="my-2 space-y-1 text-sm">
                    {q.options.map(o => (
                      <li key={o.key} className={o.key === q.answer ? 'font-medium text-emerald-700 dark:text-emerald-400' : o.key === yours ? 'text-red-600 line-through' : 'text-zinc-500'}>
                        {o.key}. <span className="inline-block align-top"><Markdown className="text-sm">{o.text}</Markdown></span>
                      </li>
                    ))}
                  </ul>
                  <Markdown className="text-sm">{q.explanation}</Markdown>
                  <AskDruButton q={q} chosen={yours} />
                </div>
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}
