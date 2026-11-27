'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { ArrowRight, Check, Clipboard, Download, FileText, LoaderCircle, Plus, Sparkles, Trash, Upload } from 'lucide-react';
import { parseQuiz } from '@/lib/parse-quiz';
import { splitByHeading } from '@/lib/parse-content';
import { buildGeneratePrompt, downloadText, fileSlug, toStandardMarkdown } from '@/lib/standard-md';
import { useSessions, type SavedSession } from '@/lib/storage';
import { Markdown } from '@/components/ui/Markdown';
import { DruTip } from '@/components/brand/DruTip';

type Tab = 'md' | 'generate';

export function SessionManager({ selectedId, exampleMarkdown }: { selectedId: string | null; exampleMarkdown: string }) {
  const router = useRouter();
  const [sessions, setSessions] = useSessions();
  const selected = selectedId ? sessions.find(s => s.id === selectedId) : undefined;

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="space-y-2">
        <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">Sesi tersimpan</div>
        <Link href="/session" className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm ${!selectedId ? 'bg-zinc-100 font-medium dark:bg-zinc-800' : 'hover:bg-zinc-100 dark:hover:bg-zinc-900'}`}>
          <Plus className="size-4" /> Sesi baru
        </Link>
        <Link href="/cheatsheet" className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-900">
          <FileText className="size-4" /> Materi AGIT (lokal)
        </Link>
        {sessions.map(s => (
          <Link
            key={s.id}
            href={`/session?id=${s.id}`}
            className={`block truncate rounded-md px-2 py-1.5 text-sm ${s.id === selectedId ? 'bg-zinc-100 font-medium dark:bg-zinc-800' : 'hover:bg-zinc-100 dark:hover:bg-zinc-900'}`}
          >
            {s.position}
            <span className="block text-[11px] font-normal text-zinc-500">
              {s.source} · {new Date(s.createdAt).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
            </span>
          </Link>
        ))}
        {sessions.length === 0 && <p className="px-2 text-xs text-zinc-500">Belum ada. Sesi disimpan di localStorage browser ini.</p>}
      </aside>

      <div className="min-w-0">
        {selectedId && !selected ? (
          <div className="panel p-6 text-sm text-zinc-500">Sesi tidak ditemukan di browser ini.</div>
        ) : selected ? (
          <SessionPreview
            session={selected}
            onDelete={() => {
              setSessions(list => list.filter(s => s.id !== selected.id));
              router.push('/session');
            }}
          />
        ) : (
          <NewSessionForm
            exampleMarkdown={exampleMarkdown}
            onSave={s => {
              setSessions(list => [s, ...list]);
              router.push(`/session?id=${s.id}`);
            }}
          />
        )}
      </div>
    </div>
  );
}

function NewSessionForm({ onSave, exampleMarkdown }: { onSave: (s: SavedSession) => void; exampleMarkdown: string }) {
  const [position, setPosition] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [tab, setTab] = useState<Tab>('md');
  const [markdown, setMarkdown] = useState('');
  const [source, setSource] = useState<'upload' | 'paste'>('paste');
  const [count, setCount] = useState(30);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fallbackPrompt, setFallbackPrompt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const preview = useMemo(() => (markdown.trim() ? parseQuiz(markdown) : null), [markdown]);

  function save(md: string, src: SavedSession['source']) {
    const parsed = parseQuiz(md);
    if (parsed.questions.length === 0) {
      setError('Tidak ada soal yang terbaca. Pastikan formatnya: **1.** Soal → A. … D. → tabel "Kunci & Pembahasan".');
      return;
    }
    const title = /^#\s+(.+)$/m.exec(md)?.[1];
    onSave({
      id: crypto.randomUUID(),
      position: position.trim() || title || 'Sesi tanpa nama',
      qualifications: qualifications.trim(),
      markdown: md,
      source: src,
      createdAt: new Date().toISOString(),
    });
  }

  async function generate() {
    setError(null);
    setFallbackPrompt(null);
    if (!position.trim() || !qualifications.trim()) {
      setError('Isi Nama Posisi dan Kualifikasi dulu.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ position, qualifications, count }),
      });
      const data = (await res.json()) as { markdown?: string; error?: string; message?: string; prompt?: string };
      if (res.status === 501) {
        setFallbackPrompt(data.prompt ?? buildGeneratePrompt(position, qualifications, count));
        setError(data.message ?? 'API key belum diisi.');
        return;
      }
      if (!res.ok || !data.markdown) {
        setError(data.error ?? `Gagal (HTTP ${res.status}).`);
        if (data.prompt) setFallbackPrompt(data.prompt);
        return;
      }
      save(data.markdown, 'generate');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function copyPrompt() {
    const p = fallbackPrompt ?? buildGeneratePrompt(position || '<Nama Posisi>', qualifications || '<Kualifikasi>', count);
    await navigator.clipboard.writeText(p);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sesi Baru</h1>
        <p className="mt-1 text-sm text-zinc-500">Masukkan posisi dan kualifikasi, lalu upload/paste soal .md atau generate otomatis.</p>
      </div>

      <DruTip mood="cheer" title="Posisi baru?">
        Paste kualifikasi dari job description selengkap mungkin. Makin detail, makin relevan soal dan cheat sheet yang kubuat.
      </DruTip>

      <div className="panel space-y-4 p-5">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Nama Posisi</span>
          <input className="field" value={position} onChange={e => setPosition(e.target.value)} placeholder="mis. Front-end Developer (Next.js)" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Kualifikasi Pekerjaan</span>
          <textarea
            className="field min-h-32 font-mono text-[13px]"
            value={qualifications}
            onChange={e => setQualifications(e.target.value)}
            placeholder="Paste responsibilities & qualifications dari job description…"
          />
        </label>
      </div>

      <div className="inline-flex rounded-md border border-zinc-200 p-0.5 dark:border-zinc-800">
        {(
          [
            ['md', 'Upload / Paste .md'],
            ['generate', 'Auto-Generate Soal'],
          ] as const
        ).map(([k, l]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded px-3 py-1.5 text-sm font-medium ${tab === k ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'text-zinc-500'}`}
          >
            {l}
          </button>
        ))}
      </div>

      {tab === 'md' ? (
        <div className="panel space-y-3 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <label className="btn cursor-pointer">
              <Upload className="size-4" /> Upload .md
              <input
                type="file"
                accept=".md,.markdown,text/markdown,text/plain"
                className="sr-only"
                onChange={async e => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setMarkdown(await f.text());
                  setSource('upload');
                  setError(null);
                  if (!position) setPosition(f.name.replace(/\.(md|markdown)$/i, ''));
                }}
              />
            </label>
            <button type="button" className="btn" onClick={() => setMarkdown(exampleMarkdown)}>
              Pakai template contoh
            </button>
            <button type="button" className="btn" onClick={() => downloadText('dryrun-template.md', exampleMarkdown)}>
              <Download className="size-4" /> Unduh template
            </button>
          </div>
          <textarea
            className="field min-h-64 font-mono text-[12px]"
            value={markdown}
            onChange={e => {
              setMarkdown(e.target.value);
              setSource('paste');
            }}
            placeholder={'# Judul\n\n## Cheat Sheet\n### Topik\n- poin\n\n## Soal Pilihan Ganda\n### A. Topik (1–2)\n**1.** Pertanyaan?\nA. …\nB. …\nC. …\nD. …\n\n## Kunci & Pembahasan\n| No | Jawaban | Pembahasan |\n|---|---|---|\n| 1 | B | … |'}
          />
          {preview && (
            <div className={`rounded-md border px-3 py-2 text-sm ${preview.warnings.length ? 'border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10' : 'border-emerald-300 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10'}`}>
              Terbaca <b>{preview.questions.length} soal</b> dari {new Set(preview.questions.map(q => q.section)).size} topik
              {preview.warnings.length > 0 && (
                <ul className="mt-1 list-disc pl-5 text-xs">
                  {preview.warnings.slice(0, 8).map(w => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <button type="button" className="btn-primary" disabled={!markdown.trim()} onClick={() => save(markdown, source)}>
            Parse & Simpan Sesi <ArrowRight className="size-4" />
          </button>
        </div>
      ) : (
        <div className="panel space-y-3 p-5">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Membuat cheat sheet dan soal pilihan ganda dalam format .md yang sama, lewat <code className="font-mono">/api/generate</code>. Butuh{' '}
            <code className="font-mono">ANTHROPIC_API_KEY</code> (model Claude Opus 5.5) atau <code className="font-mono">OPENAI_API_KEY</code> di{' '}
            <code className="font-mono">.env.local</code>.
          </p>
          <label className="flex items-center gap-2 text-sm">
            Jumlah soal
            <input type="number" min={10} max={45} value={count} onChange={e => setCount(Number(e.target.value))} className="field w-20 py-1" />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={generate} disabled={loading}>
              {loading ? <LoaderCircle className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              {loading ? 'Membuat soal… (bisa 1–3 menit)' : 'Generate Soal'}
            </button>
            <button type="button" className="btn" onClick={copyPrompt}>
              {copied ? <Check className="size-4" /> : <Clipboard className="size-4" />} {copied ? 'Prompt tersalin' : 'Copy Prompt'}
            </button>
          </div>
          {fallbackPrompt && (
            <div className="rounded-md border border-zinc-200 p-3 text-sm dark:border-zinc-800">
              <p className="mb-2">
                <b>Fallback manual:</b> klik <b>Copy Prompt</b>, tempel ke Claude/ChatGPT, lalu paste hasilnya di tab <b>Upload / Paste .md</b>.
              </p>
              <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded bg-zinc-50 p-2 font-mono text-[11px] dark:bg-zinc-900">{fallbackPrompt}</pre>
            </div>
          )}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200">
          {error}
        </div>
      )}
    </div>
  );
}

function SessionPreview({ session, onDelete }: { session: SavedSession; onDelete: () => void }) {
  const parsed = useMemo(() => parseQuiz(session.markdown), [session.markdown]);
  const cheat = useMemo(() => splitByHeading(session.markdown, 2).sections.find(s => /cheat\s*sheet/i.test(s.title))?.body ?? '', [session.markdown]);
  const cheatCards = useMemo(() => splitByHeading(cheat, 3), [cheat]);
  const topics = [...new Set(parsed.questions.map(q => q.section))];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{session.position}</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {parsed.questions.length} soal · {topics.length} topik · sumber: {session.source}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn"
            onClick={() =>
              downloadText(
                `${fileSlug(session.position)}.md`,
                toStandardMarkdown({ title: session.position, position: session.position, qualifications: session.qualifications, cheatSheet: cheat, questions: parsed.questions }),
              )
            }
          >
            <Download className="size-4" /> Export .md
          </button>
          <button
            type="button"
            className="btn text-red-600"
            onClick={() => {
              if (confirm(`Hapus sesi "${session.position}"?`)) onDelete();
            }}
          >
            <Trash className="size-4" /> Hapus
          </button>
          <Link href={`/quiz?session=${session.id}`} className="btn-primary">
            Mulai Kuis Sekarang <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {parsed.warnings.length > 0 && (
        <details className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm dark:border-amber-500/40 dark:bg-amber-500/10">
          <summary className="cursor-pointer">{parsed.warnings.length} peringatan parser</summary>
          <ul className="mt-2 list-disc pl-5">
            {parsed.warnings.map(w => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </details>
      )}

      {session.qualifications && (
        <details className="panel p-4">
          <summary className="cursor-pointer text-sm font-medium">Kualifikasi</summary>
          <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-zinc-600 dark:text-zinc-400">{session.qualifications}</pre>
        </details>
      )}

      {cheat && (
        <section id="cheatsheet" className="space-y-3">
          <h2 className="text-lg font-semibold">Cheat Sheet</h2>
          {cheatCards.intro && <Markdown>{cheatCards.intro}</Markdown>}
          <div className="grid gap-3 md:grid-cols-2">
            {cheatCards.sections.map(s => (
              <div key={s.title} className="panel p-4">
                <h3 className="mb-1 font-semibold">{s.title}</h3>
                <Markdown className="text-[14px]">{s.body}</Markdown>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Soal ({parsed.questions.length})</h2>
        {parsed.questions.map(q => (
          <details key={q.id} className="panel p-4">
            <summary className="cursor-pointer text-sm">
              <span className="font-mono text-xs text-zinc-500">
                #{q.id} · {q.section}
              </span>{' '}
              {q.prompt.split('\n')[0].replace(/[*`]/g, '')}
            </summary>
            <div className="mt-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <Markdown className="text-sm">{q.prompt}</Markdown>
              <ul className="my-2 space-y-1 text-sm">
                {q.options.map(o => (
                  <li key={o.key} className={o.key === q.answer ? 'font-medium text-emerald-700 dark:text-emerald-400' : 'text-zinc-500'}>
                    {o.key}. {o.text.replace(/`/g, '')}
                  </li>
                ))}
              </ul>
              <Markdown className="text-sm">{q.explanation}</Markdown>
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}
