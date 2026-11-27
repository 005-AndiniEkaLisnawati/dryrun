import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { contentStatus, loadDrills, loadQuiz, loadReadme } from '@/lib/content';
import { Markdown } from '@/components/ui/Markdown';
import { Track } from '@/components/brand/Track';

const PLAN = [
  { href: '/cheatsheet', title: 'Cheat Sheet', desc: 'Diagram, memory hook, dan jebakan. Mode Sprint kalau waktunya mepet.', time: '30–45' },
  { href: '/quiz', title: 'Kuis', desc: 'Sprint 15 soal atau semua soal, dengan pembahasan dan skor per topik.', time: '15–45' },
  { href: '/case', title: 'Studi Kasus', desc: 'Skenario "bikin fitur", checklist penilai, dan jawaban referensi.', time: '45' },
  { href: '/english', title: 'English Interview', desc: 'Kartu pertanyaan wawancara dengan poin kunci dan contoh jawaban.', time: '20' },
  { href: '/coding', title: 'Coding Drills', desc: 'Latihan kecil dengan test otomatis. Tulis, jalankan, ulangi.', time: '60–90' },
  { href: '/session', title: 'Sesi Baru', desc: 'Bawa materimu sendiri: upload .md atau generate soal untuk posisi apa pun.', time: '—' },
];

export default function OverviewPage() {
  const readme = loadReadme();
  const quiz = loadQuiz();
  const drills = loadDrills();
  const status = contentStatus();
  const questions = quiz.result.questions;
  const topicCount = new Set(questions.map(q => q.topicKey)).size;

  return (
    <div className="space-y-16 pb-8">
      {/* ---------- hero ---------- */}
      <section className="relative -mx-4 overflow-hidden bg-track text-white sm:mx-0">
        <Track className="pointer-events-none absolute -bottom-[14%] -right-[12%] w-[min(40rem,95%)] max-lg:hidden lg:bottom-0 lg:right-0 lg:w-[36rem]" />

        <div className="relative px-6 pb-8 pt-10 sm:px-10 sm:pt-12">
          <p className="label text-white/80">Tempat latihan sebelum assessment kerja</p>
          <h1 className="mt-5 text-[4.6rem] sm:text-[7.5rem] lg:text-[9rem]">
            Latihan
            <br />
            dulu<span className="text-ink">.</span>
            <br />
            <span className="text-ink">Tanding</span>
            <br />
            <span className="text-ink">kemudian.</span>
          </h1>
          <p className="mt-7 max-w-md text-lg leading-snug text-white/90">
            Cheat sheet, kuis, studi kasus, wawancara bahasa Inggris, dan drill coding. Semua materi di satu tempat, ikuti urutannya.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/quiz"
              className="btn border-white bg-white px-5 py-2.5 text-base text-ink hover:border-ink hover:bg-ink hover:text-white dark:border-white dark:text-ink"
            >
              Mulai kuis <ArrowRight className="size-4" />
            </Link>
            <Link href="/cheatsheet" className="btn border-white px-5 py-2.5 text-base text-white hover:bg-white hover:text-ink dark:border-white dark:text-white">
              Baca cheat sheet
            </Link>
          </div>

          <dl className="mt-14 grid max-w-xl grid-cols-3 border-t-2 border-white/90">
            {[
              [questions.length, 'Soal'],
              [topicCount, 'Topik'],
              [drills.length, 'Drill'],
            ].map(([n, l]) => (
              <div key={l} className="border-r border-white/40 py-3 pr-4 last:border-r-0 [&:not(:first-child)]:pl-4">
                <dt className="label text-white/75">{l}</dt>
                <dd className="display mt-1 text-6xl tabular-nums sm:text-7xl">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- rencana latihan ---------- */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3 border-b-4 border-ink pb-3 dark:border-zinc-100">
          <h2 className="display text-5xl sm:text-6xl">Rencana latihan</h2>
          <span className="label">6 lap · ± 4–5 jam · boleh dicicil</span>
        </div>
        <div className="label grid grid-cols-[3.5rem_minmax(0,1fr)_auto] gap-x-4 border-b border-zinc-300 py-2 sm:grid-cols-[6rem_14rem_minmax(0,1fr)_6rem] dark:border-zinc-800">
          <span>Lap</span>
          <span>Materi</span>
          <span className="hidden sm:block">Isi</span>
          <span className="text-right">Menit</span>
        </div>
        <ol>
          {PLAN.map((p, i) => (
            <li key={p.href}>
              <Link
                href={p.href}
                className="group grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-4 border-b border-zinc-300 py-4 transition-colors hover:bg-ink hover:text-white sm:grid-cols-[6rem_14rem_minmax(0,1fr)_6rem] dark:border-zinc-800 dark:hover:bg-white dark:hover:text-ink"
              >
                <span className="display pl-1 text-5xl tabular-nums text-track sm:text-6xl">{String(i + 1).padStart(2, '0')}</span>
                <span className="display text-2xl sm:text-3xl">{p.title}</span>
                <span className="col-start-2 text-sm text-zinc-500 group-hover:text-white/70 sm:col-start-auto sm:text-[15px] dark:group-hover:text-ink/70">{p.desc}</span>
                <span className="row-start-1 col-start-3 flex items-center justify-end gap-3 pr-2 text-right font-semibold tabular-nums sm:col-start-4">
                  {p.time}
                  <ArrowRight className="size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- README + berkas ---------- */}
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <article className="panel px-6 py-7 sm:px-10">
          <p className="label mb-5">README materi</p>
          {readme ? <Markdown>{readme.markdown}</Markdown> : <p className="text-sm text-zinc-500">README.md tidak ditemukan di content/default/.</p>}
        </article>
        <aside className="h-fit lg:sticky lg:top-32">
          <p className="label border-b-4 border-ink pb-2 text-ink dark:border-zinc-100 dark:text-zinc-100">Berkas materi</p>
          <ul>
            {status.map(s => (
              <li key={s.key} className="flex items-center gap-3 border-b border-zinc-300 py-2.5 dark:border-zinc-800">
                <span
                  className={`grid size-5 shrink-0 place-items-center text-[11px] font-bold ${s.exists ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'bg-track text-white'}`}
                  aria-label={s.exists ? 'ada' : 'tidak ada'}
                >
                  {s.exists ? '✓' : '×'}
                </span>
                <code className="truncate font-mono text-xs">{s.file}</code>
              </li>
            ))}
          </ul>
          {quiz.result.warnings.length > 0 && <p className="mt-3 text-xs text-track">{quiz.result.warnings.length} peringatan parser kuis.</p>}
        </aside>
      </section>
    </div>
  );
}
