import Link from 'next/link';
import { ArrowRight, BookOpen, Brain, CodeXml, Languages, ListChecks, Sparkles } from 'lucide-react';
import { contentStatus, loadQuiz, loadReadme } from '@/lib/content';
import { Markdown } from '@/components/ui/Markdown';

const PLAN = [
  { href: '/cheatsheet', icon: BookOpen, title: 'Visual Cheat Sheet', desc: 'Diagram, memory hook, jebakan. Aktifkan Mode Sprint jika waktunya mepet.', time: '30–45 mnt' },
  { href: '/quiz', icon: Brain, title: 'Kuis Pilihan Ganda', desc: 'Sprint 15 soal atau Full 45, dengan pembahasan dan skor per topik.', time: '15–45 mnt' },
  { href: '/case', icon: ListChecks, title: 'Studi Kasus Next.js', desc: 'Skenario "bikin fitur", checklist penilai, dan jawaban referensi.', time: '45 mnt' },
  { href: '/english', icon: Languages, title: 'English Interview', desc: 'Flashcard 10 pertanyaan dengan poin kunci dan contoh jawaban.', time: '20 mnt' },
  { href: '/coding', icon: CodeXml, title: 'Coding Drills', desc: '7 latihan JS dengan test otomatis.', time: '60–90 mnt' },
  { href: '/session', icon: Sparkles, title: 'Sesi Baru', desc: 'Upload .md atau generate soal untuk posisi lain.', time: '' },
];

export default function OverviewPage() {
  const readme = loadReadme();
  const quiz = loadQuiz();
  const status = contentStatus();

  return (
    <div className="space-y-10">
      <section className="flex flex-wrap items-end justify-between gap-6 pt-4">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-zinc-500">DryRun · workspace latihan</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Gladi bersih sebelum assessment yang sebenarnya.</h1>
          <p className="mt-3 text-zinc-500">
            {quiz.result.questions.length} soal terbaca dari {quiz.source === 'local' ? 'materi lokal' : 'contoh bawaan'}.
            {readme?.deadline && (
              <>
                {' '}
                Deadline link: <b className="text-zinc-900 dark:text-white">{readme.deadline.label}</b>.
              </>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/cheatsheet" className="btn">
            Baca Cheat Sheet
          </Link>
          <Link href="/quiz" className="btn-primary">
            Mulai Kuis Sekarang <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-mono text-[11px] uppercase tracking-wider text-zinc-500">Urutan belajar yang disarankan</h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PLAN.map((p, i) => (
            <li key={p.href}>
              <Link href={p.href} className="panel group flex h-full flex-col p-4 transition hover:border-zinc-400 dark:hover:border-zinc-600">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-zinc-400">{String(i + 1).padStart(2, '0')}</span>
                  <p.icon className="size-4" />
                  <span className="font-medium">{p.title}</span>
                  {p.time && <span className="ml-auto font-mono text-[11px] text-zinc-400">{p.time}</span>}
                </div>
                <p className="mt-2 text-sm text-zinc-500">{p.desc}</p>
                <span className="mt-auto pt-3 text-sm font-medium opacity-0 transition group-hover:opacity-100">Buka →</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="panel p-6">
          <h2 className="mb-4 font-mono text-[11px] uppercase tracking-wider text-zinc-500">README</h2>
          {readme ? <Markdown>{readme.markdown}</Markdown> : <p className="text-sm text-zinc-500">README.md tidak ditemukan di content/.</p>}
        </div>
        <aside className="panel h-fit p-4">
          <h2 className="mb-3 font-mono text-[11px] uppercase tracking-wider text-zinc-500">Status materi</h2>
          <ul className="space-y-1.5 text-sm">
            {status.map(s => (
              <li key={s.key} className="flex items-center gap-2">
                <span className={s.exists ? 'text-emerald-500' : 'text-red-500'}>{s.exists ? '●' : '○'}</span>
                <code className="truncate font-mono text-xs">{s.file}</code>
              </li>
            ))}
          </ul>
          {quiz.result.warnings.length > 0 && <p className="mt-3 text-xs text-red-600">{quiz.result.warnings.length} peringatan parser kuis.</p>}
        </aside>
      </section>
    </div>
  );
}
