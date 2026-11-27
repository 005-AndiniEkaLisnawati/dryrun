'use client';

import { ChevronRight, Terminal } from 'lucide-react';
import type { CodingDrill } from '@/lib/parse-content';
import { useStored } from '@/lib/storage';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { DruTip } from '@/components/brand/DruTip';

type Status = 'todo' | 'doing' | 'done';
const EMPTY: Record<string, Status> = {};
const NEXT: Record<Status, Status> = { todo: 'doing', doing: 'done', done: 'todo' };
const LABEL: Record<Status, string> = { todo: 'Belum', doing: 'Dikerjakan', done: 'Lulus test' };
const TONE: Record<Status, string> = {
  todo: 'border-zinc-200 text-zinc-500 dark:border-zinc-800',
  doing: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300',
  done: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300',
};

export function CodingDrills({ drills }: { drills: CodingDrill[] }) {
  const [status, setStatus] = useStored<Record<string, Status>>('dryrun.coding.status', EMPTY);
  const done = drills.filter(d => status[d.file] === 'done').length;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Coding Drills</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {drills.length} latihan dengan test otomatis (Node bawaan, tanpa <code className="font-mono">npm install</code>). {done}/{drills.length} lulus.
          </p>
        </div>
      </div>

      <DruTip mood={done === drills.length && drills.length > 0 ? 'cheer' : 'thinking'} title={done === drills.length && drills.length > 0 ? 'Semua lulus!' : 'Tips Dru:'}>
        {done === drills.length && drills.length > 0
          ? 'Keren, semua test hijau. Coba kerjakan ulang yang tersulit tanpa melihat jawaban.'
          : 'Kerjakan satu drill, jalankan test, lalu tandai lulus. Kalau mentok lebih dari 15 menit, intip solusinya lalu ulangi dari nol.'}
      </DruTip>

      <div className="panel p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <Terminal className="size-4" /> Perintah terminal
        </div>
        <CodeBlock
          lang="bash"
          code={`cd content/assessment-prep-agit/coding
npm test                     # cek jawabanmu (exercises/)
npm run test:solution        # cek kunci jawaban (solutions/)
node --test tests/01-debounce.test.js   # satu soal saja`}
        />
        <p className="text-xs text-zinc-500">
          Tulis jawaban di <code className="font-mono">exercises/*.js</code> (hapus <code className="font-mono">throw new Error(&apos;TODO&apos;)</code>). Buka{' '}
          <code className="font-mono">solutions/</code> setelah mencoba sendiri.
        </p>
      </div>

      <ul className="space-y-2">
        {drills.map(d => {
          const s = status[d.file] ?? 'todo';
          return (
            <li key={d.file} className="panel overflow-hidden">
              <div className="flex items-start gap-3 p-4">
                <span className="font-mono text-sm text-zinc-400">{d.number}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{d.title}</div>
                  <p className="mt-0.5 line-clamp-2 text-sm text-zinc-500">{d.description.split('\n')[0]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setStatus(x => ({ ...x, [d.file]: NEXT[s] }))}
                  className={`shrink-0 rounded-md border px-2 py-1 text-xs font-medium ${TONE[s]}`}
                  title="Klik untuk ganti status"
                >
                  {s === 'done' ? '✓ ' : ''}
                  {LABEL[s]}
                </button>
              </div>
              <details className="group border-t border-zinc-200 dark:border-zinc-800">
                <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2 text-sm text-zinc-600 dark:text-zinc-400">
                  <ChevronRight className="size-4 transition group-open:rotate-90" /> Detail soal & starter code
                </summary>
                <div className="px-4 pb-4">
                  <pre className="whitespace-pre-wrap font-sans text-sm text-zinc-700 dark:text-zinc-300">{d.description}</pre>
                  <CodeBlock code={`node --test ${d.testFile}`} lang="bash" />
                  <CodeBlock code={d.starter} lang="js" title={`exercises/${d.file}`} />
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
