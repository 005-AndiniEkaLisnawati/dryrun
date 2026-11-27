'use client';

import { useState } from 'react';
import { Figure, Lane, StepControls } from './primitives';

const CODE = [
  "console.log('1');",
  "setTimeout(() => console.log('2'), 0);",
  "Promise.resolve().then(() => console.log('3'));",
  "console.log('4');",
];

interface LoopState {
  line: number | null;
  stack: string[];
  web: string[];
  micro: string[];
  macro: string[];
  out: string[];
  note: string;
}

const STEPS: LoopState[] = [
  { line: null, stack: [], web: [], micro: [], macro: [], out: [], note: 'Tebak dulu urutan output-nya, lalu klik Next.' },
  { line: 0, stack: ['main()', "console.log('1')"], web: [], micro: [], macro: [], out: ['1'], note: 'Kode sinkron langsung dijalankan di Call Stack, jadi 1 dicetak.' },
  { line: 1, stack: ['main()', 'setTimeout(cb, 0)'], web: ['timer 0ms → cb'], micro: [], macro: [], out: ['1'], note: 'setTimeout diserahkan ke Web API (timer). Callback-nya BELUM jalan.' },
  {
    line: 2,
    stack: ['main()', '.then(cb)'],
    web: [],
    micro: ["() => log('3')"],
    macro: ["() => log('2')"],
    out: ['1'],
    note: 'Timer 0ms selesai, jadi callback-nya antre di Macrotask Queue. .then() mendaftarkan callback ke Microtask Queue.',
  },
  { line: 3, stack: ['main()', "console.log('4')"], web: [], micro: ["() => log('3')"], macro: ["() => log('2')"], out: ['1', '4'], note: 'Masih kode sinkron, jadi 4 dicetak sebelum callback mana pun.' },
  { line: null, stack: [], web: [], micro: ["() => log('3')"], macro: ["() => log('2')"], out: ['1', '4'], note: 'Script selesai dan Call Stack kosong. Event loop menguras Microtask Queue DULU sampai habis.' },
  { line: null, stack: ["() => log('3')"], web: [], micro: [], macro: ["() => log('2')"], out: ['1', '4', '3'], note: 'Microtask dijalankan, jadi 3 dicetak.' },
  { line: null, stack: ["() => log('2')"], web: [], micro: [], macro: [], out: ['1', '4', '3', '2'], note: 'Microtask sudah kosong, baru ambil SATU macrotask, jadi 2 dicetak. Hasil akhir: 1 4 3 2.' },
];

export function EventLoopDiagram() {
  const [step, setStep] = useState(0);
  const s = STEPS[step];
  return (
    <Figure title="Event Loop — simulasi langkah demi langkah">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <pre className="overflow-x-auto rounded-md border border-zinc-200 bg-white p-2 font-mono text-[12px] leading-6 dark:border-zinc-800 dark:bg-zinc-950">
          {CODE.map((l, i) => (
            <div key={l} className={`rounded px-1 ${s.line === i ? 'bg-indigo-100 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-100' : ''}`}>
              <span className="mr-2 select-none text-zinc-400">{i + 1}</span>
              {l}
            </div>
          ))}
        </pre>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Lane label="Call Stack" items={s.stack} tone="zinc" />
          <Lane label="Web APIs" items={s.web} tone="amber" />
          <Lane label="Microtask" items={s.micro} tone="violet" />
          <Lane label="Macrotask" items={s.macro} tone="blue" />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">Console</span>
          <div className="flex gap-1">
            {s.out.length === 0 && <span className="font-mono text-[12px] text-zinc-400">—</span>}
            {s.out.map((o, i) => (
              <span key={i} className="grid size-6 place-items-center rounded bg-zinc-900 font-mono text-[12px] text-white dark:bg-white dark:text-zinc-900">
                {o}
              </span>
            ))}
          </div>
        </div>
        <StepControls step={step} total={STEPS.length} onChange={setStep} />
      </div>
      <p className="mt-2 min-h-[2.5rem] text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">{s.note}</p>
      <p className="text-[12px] text-zinc-500">
        Prioritas: <b>Sinkron</b> → <b className="text-violet-600 dark:text-violet-400">semua Microtask</b> (Promise, await) →{' '}
        <b className="text-sky-600 dark:text-sky-400">satu Macrotask</b> (setTimeout, setInterval) → ulangi.
      </p>
    </Figure>
  );
}

export function ClosureReferenceDiagram() {
  return (
    <Figure title="Value vs Reference · Closure">
      <div className="grid gap-3 md:grid-cols-3">
        {/* value */}
        <div className="rounded-md border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-2 text-[12px] font-semibold">Primitive → disalin NILAINYA</div>
          <pre className="mb-3 font-mono text-[11px] text-zinc-500">{'let a = 1;\nlet b = a;\nb = 2;'}</pre>
          <div className="flex gap-2">
            {[
              ['a', '1'],
              ['b', '2'],
            ].map(([k, v]) => (
              <div key={k} className="flex-1 rounded border border-zinc-300 text-center dark:border-zinc-700">
                <div className="border-b border-zinc-300 font-mono text-[11px] text-zinc-500 dark:border-zinc-700">{k}</div>
                <div className="py-1 font-mono text-lg">{v}</div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[12px] text-zinc-500">Dua kotak terpisah, jadi `a` tetap 1.</p>
        </div>
        {/* reference */}
        <div className="rounded-md border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-2 text-[12px] font-semibold">Object/Array → disalin ALAMATNYA</div>
          <pre className="mb-3 font-mono text-[11px] text-zinc-500">{'const o1 = { n: 1 };\nconst o2 = o1;\no2.n = 2; // o1.n juga 2!'}</pre>
          <svg viewBox="0 0 220 90" className="w-full" role="img" aria-label="o1 dan o2 menunjuk objek yang sama">
            <defs>
              <marker id="arr-ref" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0,0 L10,5 L0,10 z" className="fill-zinc-500" />
              </marker>
            </defs>
            <rect x="4" y="8" width="44" height="26" rx="4" className="fill-transparent stroke-zinc-400" />
            <text x="26" y="25" textAnchor="middle" className="fill-current font-mono text-[11px]">o1</text>
            <rect x="4" y="54" width="44" height="26" rx="4" className="fill-transparent stroke-zinc-400" />
            <text x="26" y="71" textAnchor="middle" className="fill-current font-mono text-[11px]">o2</text>
            <path d="M50,21 C100,21 110,45 140,45" className="fill-none stroke-zinc-500" markerEnd="url(#arr-ref)" />
            <path d="M50,67 C100,67 110,45 140,45" className="fill-none stroke-zinc-500" markerEnd="url(#arr-ref)" />
            <rect x="142" y="28" width="72" height="34" rx="6" className="fill-violet-100 stroke-violet-400 dark:fill-violet-500/20" />
            <text x="178" y="49" textAnchor="middle" className="fill-current font-mono text-[11px]">{'{ n: 2 }'}</text>
          </svg>
          <p className="text-[12px] text-zinc-500">Satu objek di memori dengan dua &quot;alamat&quot;. Spread `{'{...o1}'}` hanya menyalin lapis pertama (shallow).</p>
        </div>
        {/* closure */}
        <div className="rounded-md border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-2 text-[12px] font-semibold">Closure = fungsi + &quot;ransel&quot; variabel</div>
          <pre className="mb-3 font-mono text-[11px] text-zinc-500">{'function counter() {\n  let count = 0;\n  return () => ++count;\n}\nconst inc = counter();\ninc(); inc(); // 2'}</pre>
          <div className="flex items-center gap-2">
            <div className="rounded-md border border-dashed border-emerald-400 px-2 py-1 font-mono text-[11px]">inc()</div>
            <span className="text-zinc-400">membawa</span>
            <div className="rounded-full bg-emerald-100 px-2.5 py-1 font-mono text-[11px] text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200">🎒 count = 2</div>
          </div>
          <p className="mt-2 text-[12px] text-zinc-500">`count` tetap hidup walau `counter()` sudah selesai, dan tidak bisa diakses dari luar.</p>
        </div>
      </div>
    </Figure>
  );
}
