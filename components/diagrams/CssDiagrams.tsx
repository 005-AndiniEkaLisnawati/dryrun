'use client';

import { useState } from 'react';
import { Figure } from './primitives';

const JUSTIFY = ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'] as const;
const ALIGN = ['stretch', 'flex-start', 'center', 'flex-end'] as const;

export function FlexPlayground() {
  const [dir, setDir] = useState<'row' | 'column'>('row');
  const [justify, setJustify] = useState<(typeof JUSTIFY)[number]>('space-between');
  const [align, setAlign] = useState<(typeof ALIGN)[number]>('center');
  return (
    <Figure title="Flexbox playground — ubah dan lihat">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="space-y-2 text-[12px]">
          <Control label="flex-direction" value={dir} options={['row', 'column']} onChange={v => setDir(v as 'row' | 'column')} />
          <Control label="justify-content" hint={dir === 'row' ? 'sumbu utama = horizontal ↔' : 'sumbu utama = VERTIKAL ↕'} value={justify} options={[...JUSTIFY]} onChange={v => setJustify(v as (typeof JUSTIFY)[number])} />
          <Control label="align-items" hint={dir === 'row' ? 'sumbu silang = vertikal ↕' : 'sumbu silang = HORIZONTAL ↔'} value={align} options={[...ALIGN]} onChange={v => setAlign(v as (typeof ALIGN)[number])} />
          <pre className="rounded-md border border-zinc-200 bg-white p-2 font-mono text-[11px] dark:border-zinc-800 dark:bg-zinc-950">{`.container {
  display: flex;
  flex-direction: ${dir};
  justify-content: ${justify};
  align-items: ${align};
}`}</pre>
        </div>
        <div
          className="h-52 rounded-md border-2 border-dashed border-zinc-300 bg-white p-2 transition-all dark:border-zinc-700 dark:bg-zinc-950"
          style={{ display: 'flex', flexDirection: dir, justifyContent: justify, alignItems: align, gap: 6 }}
        >
          {[
            { w: 48, h: 36, c: 'bg-sky-400' },
            { w: 64, h: 56, c: 'bg-violet-400' },
            { w: 40, h: 28, c: 'bg-emerald-400' },
          ].map((b, i) => (
            <div
              key={i}
              className={`grid place-items-center rounded font-mono text-[11px] font-semibold text-white ${b.c}`}
              style={{
                width: align === 'stretch' && dir === 'column' ? undefined : b.w,
                height: align === 'stretch' && dir === 'row' ? undefined : b.h,
                minWidth: 28,
                minHeight: 24,
              }}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-[1fr_1.3fr]">
        <p className="text-[12px] text-zinc-600 dark:text-zinc-400">
          <b>Grid</b> untuk 2 dimensi: <code className="font-mono">grid-template-columns: repeat(3, 1fr)</code>, lalu item bisa melebar dengan{' '}
          <code className="font-mono">grid-column: span 2</code>.
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          <div className="col-span-2 rounded bg-indigo-400 py-2 text-center font-mono text-[11px] text-white">span 2</div>
          <div className="rounded bg-zinc-300 py-2 text-center font-mono text-[11px] dark:bg-zinc-700">1</div>
          <div className="rounded bg-zinc-300 py-2 text-center font-mono text-[11px] dark:bg-zinc-700">1</div>
          <div className="rounded bg-zinc-300 py-2 text-center font-mono text-[11px] dark:bg-zinc-700">1</div>
          <div className="rounded bg-zinc-300 py-2 text-center font-mono text-[11px] dark:bg-zinc-700">1</div>
        </div>
      </div>
    </Figure>
  );
}

function Control({ label, hint, value, options, onChange }: { label: string; hint?: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between font-mono text-[11px] text-zinc-500">
        <span>{label}</span>
        {hint && <span className="text-indigo-600 dark:text-indigo-400">{hint}</span>}
      </div>
      <div className="flex flex-wrap gap-1">
        {options.map(o => (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            className={`rounded border px-1.5 py-0.5 font-mono text-[11px] ${
              value === o ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900' : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950'
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

export function BoxModelDiagram() {
  return (
    <Figure title="Box model · border-box">
      <div className="grid items-center gap-3 sm:grid-cols-[auto_1fr]">
        <div className="rounded border-2 border-dashed border-amber-400 p-3 text-center text-[10px] text-amber-700 dark:text-amber-300">
          margin
          <div className="mt-1 rounded border-[6px] border-zinc-500 bg-emerald-100 p-3 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">
            padding
            <div className="mt-1 rounded bg-sky-200 px-4 py-2 text-sky-900 dark:bg-sky-500/30 dark:text-sky-100">content</div>
          </div>
        </div>
        <div className="font-mono text-[12px] leading-6">
          <div>
            width: 200px; padding: 20px; border: 5px
          </div>
          <div>
            <b>content-box</b> → total = 200 + 40 + 10 = <b>250px</b>
          </div>
          <div className="text-emerald-700 dark:text-emerald-400">
            <b>border-box</b> → total = <b>200px</b> (padding & border masuk ke dalam)
          </div>
        </div>
      </div>
    </Figure>
  );
}

export function TestingPyramid() {
  const layers = [
    { label: 'E2E', tools: 'Playwright · Cypress', note: 'sedikit · lambat · mahal · paling mirip user', cls: 'fill-red-200 dark:fill-red-500/30' },
    { label: 'Integration', tools: 'RTL + MSW', note: 'beberapa komponen + API mock', cls: 'fill-amber-200 dark:fill-amber-500/30' },
    { label: 'Unit', tools: 'Jest · Vitest · RTL', note: 'banyak · cepat · murah', cls: 'fill-emerald-200 dark:fill-emerald-500/30' },
  ];
  return (
    <Figure title="Piramida Testing">
      <div className="grid items-center gap-3 sm:grid-cols-[220px_1fr]">
        <svg viewBox="0 0 220 150" className="w-full" role="img" aria-label="Piramida testing: unit di bawah, integration di tengah, E2E di puncak">
          <polygon points="110,4 146,54 74,54" className={layers[0].cls} />
          <polygon points="74,58 146,58 182,100 38,100" className={layers[1].cls} />
          <polygon points="38,104 182,104 216,146 4,146" className={layers[2].cls} />
          <text x="110" y="42" textAnchor="middle" className="fill-current text-[11px] font-semibold">E2E</text>
          <text x="110" y="84" textAnchor="middle" className="fill-current text-[11px] font-semibold">Integration</text>
          <text x="110" y="130" textAnchor="middle" className="fill-current text-[11px] font-semibold">Unit</text>
        </svg>
        <ul className="space-y-2 text-[12px]">
          {layers.map(l => (
            <li key={l.label}>
              <b>{l.label}</b> <span className="font-mono text-zinc-500">({l.tools})</span>
              <div className="text-zinc-500">{l.note}</div>
            </li>
          ))}
          <li className="font-mono text-[11px] text-zinc-500">RTL: getBy → throw · queryBy → null · findBy → Promise</li>
        </ul>
      </div>
    </Figure>
  );
}

export function GitBranchGraph() {
  const main = [30, 90, 290, 350];
  return (
    <Figure title="Alur branching Git (feature branch + PR)">
      <svg viewBox="0 0 400 130" className="w-full max-w-2xl" role="img" aria-label="Branch feature keluar dari main, lalu di-merge kembali lewat pull request">
        <line x1="20" y1="40" x2="380" y2="40" className="stroke-zinc-400" strokeWidth="2" />
        <path d="M90,40 C120,40 120,95 150,95 L230,95 C260,95 260,40 290,40" className="fill-none stroke-indigo-500" strokeWidth="2" />
        {main.map((x, i) => (
          <circle key={x} cx={x} cy="40" r={i === 2 ? 8 : 6} className={i === 2 ? 'fill-indigo-500' : 'fill-zinc-500'} />
        ))}
        {[150, 190, 230].map(x => (
          <circle key={x} cx={x} cy="95" r="6" className="fill-indigo-400" />
        ))}
        <text x="20" y="22" className="fill-current font-mono text-[10px]">main</text>
        <text x="150" y="120" className="fill-indigo-600 font-mono text-[10px] dark:fill-indigo-300">feature/login</text>
        <text x="62" y="62" className="fill-zinc-500 font-mono text-[9px]">switch -c</text>
        <text x="176" y="82" className="fill-zinc-500 font-mono text-[9px]">commit ×3</text>
        <text x="262" y="22" className="fill-zinc-500 font-mono text-[9px]">PR + review → merge</text>
      </svg>
      <div className="mt-2 grid gap-2 text-[12px] sm:grid-cols-2">
        <div className="rounded-md border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-950">
          <b>merge</b>: menyimpan history asli + merge commit. Aman untuk branch bersama.
        </div>
        <div className="rounded-md border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-950">
          <b>rebase</b>: menulis ulang commit agar history linear. <span className="text-red-600 dark:text-red-400">Jangan untuk branch yang sudah di-push & dipakai orang lain.</span>
        </div>
        <div className="rounded-md border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-950">
          <b>revert &lt;hash&gt;</b>: commit baru yang membatalkan commit lama. Aman untuk branch publik.
        </div>
        <div className="rounded-md border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-950">
          <b>stash</b>: simpan perubahan sementara · <b>pull</b> = fetch + merge
        </div>
      </div>
    </Figure>
  );
}

export function ScrumCycle() {
  const flow = ['Product Backlog', 'Sprint Planning', 'Sprint Backlog', 'Sprint 1–4 minggu (Daily Scrum ≤15 mnt)', 'Increment', 'Sprint Review', 'Retrospective'];
  return (
    <Figure title="Siklus Scrum">
      <div className="flex flex-wrap items-center gap-1.5">
        {flow.map((f, i) => (
          <span key={f} className="flex items-center gap-1.5">
            <span className={`rounded-md px-2 py-1 text-[12px] ${i === 5 ? 'bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-200' : i === 6 ? 'bg-violet-100 text-violet-900 dark:bg-violet-500/15 dark:text-violet-200' : 'bg-zinc-100 dark:bg-zinc-800'}`}>{f}</span>
            {i < flow.length - 1 && <span className="text-zinc-400">→</span>}
          </span>
        ))}
        <span className="text-zinc-400">↺</span>
      </div>
      <div className="mt-3 grid gap-2 text-[12px] sm:grid-cols-3">
        <div><b>Product Owner</b>: memprioritaskan backlog (&quot;apa&quot;)</div>
        <div><b>Scrum Master</b>: fasilitator, menghapus hambatan</div>
        <div><b>Developers</b>: membangun increment</div>
      </div>
      <p className="mt-2 text-[12px] text-zinc-500">
        User story: <i>As a [role], I want [goal], so that [benefit]</i> + acceptance criteria. JIRA: Epic → Story → Task/Sub-task, Bug.
      </p>
    </Figure>
  );
}
