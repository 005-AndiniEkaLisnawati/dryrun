import Link from 'next/link';
import { ArrowRight, BookOpen, Brain, CodeXml, Languages, ListChecks, Sparkles } from 'lucide-react';
import { contentStatus, loadQuiz, loadReadme } from '@/lib/content';
import { Markdown } from '@/components/ui/Markdown';
import { HeroScene } from '@/components/brand/HeroScene';

const PLAN = [
  { href: '/cheatsheet', icon: BookOpen, title: 'Visual Cheat Sheet', desc: 'Diagram, memory hook, jebakan. Aktifkan Mode Sprint jika waktunya mepet.', time: '30–45 mnt', tone: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300', bar: 'from-indigo-500' },
  { href: '/quiz', icon: Brain, title: 'Kuis Pilihan Ganda', desc: 'Sprint 15 soal atau Full 45, dengan pembahasan dan skor per topik.', time: '15–45 mnt', tone: 'bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300', bar: 'from-violet-500' },
  { href: '/case', icon: ListChecks, title: 'Studi Kasus Next.js', desc: 'Skenario "bikin fitur", checklist penilai, dan jawaban referensi.', time: '45 mnt', tone: 'bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300', bar: 'from-sky-500' },
  { href: '/english', icon: Languages, title: 'English Interview', desc: 'Flashcard 10 pertanyaan dengan poin kunci dan contoh jawaban.', time: '20 mnt', tone: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300', bar: 'from-emerald-500' },
  { href: '/coding', icon: CodeXml, title: 'Coding Drills', desc: '7 latihan JS dengan test otomatis.', time: '60–90 mnt', tone: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300', bar: 'from-amber-500' },
  { href: '/session', icon: Sparkles, title: 'Sesi Baru', desc: 'Upload .md atau generate soal untuk posisi lain.', time: '', tone: 'bg-rose-100 text-rose-500 dark:bg-rose-500/15 dark:text-rose-300', bar: 'from-rose-500' },
];

export default function OverviewPage() {
  const readme = loadReadme();
  const quiz = loadQuiz();
  const status = contentStatus();

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-rose-50 px-6 py-8 sm:px-10 sm:py-10 dark:border-indigo-500/15 dark:from-indigo-950/50 dark:via-zinc-950 dark:to-rose-950/20">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(99_102_241/0.12)_1px,transparent_0)] [background-size:22px_22px]" />
        <div className="relative grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white/80 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-indigo-600 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
              <Sparkles className="size-3" /> DryRun · workspace latihan
            </span>
            <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Gladi bersih sebelum{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-500 to-rose-500 bg-clip-text text-transparent dark:from-indigo-300 dark:via-violet-300 dark:to-rose-300">
                assessment
              </span>{' '}
              yang sebenarnya.
            </h1>
            <p className="mt-4 text-zinc-600 dark:text-zinc-400">
              {quiz.result.questions.length} soal terbaca dari {quiz.source === 'local' ? 'materi lokal' : 'contoh bawaan'}.
              {readme?.deadline && (
                <>
                  {' '}
                  Deadline link: <b className="text-zinc-900 dark:text-white">{readme.deadline.label}</b>.
                </>
              )}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/quiz" className="btn-primary px-4 py-2">
                Mulai Kuis Sekarang <ArrowRight className="size-4" />
              </Link>
              <Link href="/cheatsheet" className="btn px-4 py-2">
                Baca Cheat Sheet
              </Link>
            </div>
            <div className="speech-bubble speech-bubble-r mt-8 ml-auto w-fit max-w-xs rounded-2xl border border-indigo-100 bg-white px-4 py-3 text-sm shadow-sm max-md:hidden dark:border-zinc-800 dark:bg-zinc-900">
              <b className="text-indigo-600 dark:text-indigo-300">Hai, aku Dru!</b> Pemanasan dulu yuk. Ikuti urutan di bawah, aku temani sampai hari H.
            </div>
          </div>
          <HeroScene questionCount={quiz.result.questions.length} />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Urutan belajar yang disarankan</h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PLAN.map((p, i) => (
            <li key={p.href}>
              <Link
                href={p.href}
                className="panel group relative flex h-full flex-col overflow-hidden p-5 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/5 dark:hover:border-indigo-500/30"
              >
                <span aria-hidden className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${p.bar} to-transparent opacity-0 transition group-hover:opacity-100`} />
                <div className="flex items-start gap-3">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${p.tone}`}>
                    <p.icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] text-zinc-400">Langkah {String(i + 1).padStart(2, '0')}</span>
                    <p className="font-medium leading-tight">{p.title}</p>
                  </div>
                  {p.time && <span className="ml-auto shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-500 dark:bg-zinc-800">{p.time}</span>}
                </div>
                <p className="mt-3 text-sm text-zinc-500">{p.desc}</p>
                <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-medium text-indigo-600 transition group-hover:gap-2 dark:text-indigo-300">
                  Buka <ArrowRight className="size-3.5" />
                </span>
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
