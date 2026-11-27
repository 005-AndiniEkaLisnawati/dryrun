'use client';

import { useEffect, useRef, useState } from 'react';
import { Figure } from './primitives';

type Phase = 'idle' | 'trigger' | 'render' | 'commit' | 'cleanup' | 'effect';

const PHASES: { id: Exclude<Phase, 'idle'>; label: string; desc: string; analogy: string }[] = [
  { id: 'trigger', label: '1 · Trigger', desc: 'setState / props berubah / parent re-render / context berubah', analogy: 'pesanan masuk' },
  { id: 'render', label: '2 · Render', desc: 'Fungsi komponen dipanggil ulang, JSX dihitung, useMemo/useCallback cek deps', analogy: 'memasak' },
  { id: 'commit', label: '3 · Commit', desc: 'React mengupdate DOM yang berubah saja, lalu browser paint', analogy: 'menyajikan' },
  { id: 'cleanup', label: '4 · Cleanup', desc: 'Cleanup effect LAMA dijalankan (jika deps berubah)', analogy: 'buang sisa lama' },
  { id: 'effect', label: '5 · Effect', desc: 'useEffect baru jalan SETELAH layar tampil', analogy: 'cuci piring' },
];

export function RenderCycleDiagram() {
  const [count, setCount] = useState(0);
  const [renders, setRenders] = useState(1);
  const [phase, setPhase] = useState<Phase>('idle');
  const [log, setLog] = useState<string[]>(['Mount: render #1 → commit → effect jalan (count=0)']);
  const ref = useRef(0);
  const [refShown, setRefShown] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function runSetState() {
    if (phase !== 'idle') return;
    const next = count + 1;
    const r = renders + 1;
    const seq: [Phase, string][] = [
      ['trigger', `setCount(${next}) dipanggil, React menjadwalkan re-render`],
      ['render', `Render #${r}: Counter() dipanggil ulang, count = ${next}`],
      ['commit', `Commit: DOM <span> diupdate jadi ${next}`],
      ['cleanup', `Cleanup effect lama (masih melihat count=${count})`],
      ['effect', `Effect baru jalan (count=${next})`],
    ];
    seq.forEach(([p, msg], i) => {
      timers.current.push(
        setTimeout(() => {
          setPhase(p);
          setLog(l => [msg, ...l].slice(0, 8));
          if (p === 'commit') {
            setCount(next);
            setRenders(r);
            setRefShown(ref.current); // nilai ref baru terlihat karena ada render
          }
        }, i * 650),
      );
    });
    timers.current.push(setTimeout(() => setPhase('idle'), seq.length * 650 + 200));
  }

  function bumpRef() {
    ref.current += 1;
    setLog(l => [`ref.current = ${ref.current}: TIDAK ada render (layar masih menampilkan ${refShown})`, ...l].slice(0, 8));
  }

  return (
    <Figure title="Siklus Render & Hooks — klik tombolnya">
      <div className="grid gap-2 sm:grid-cols-5">
        {PHASES.map(p => (
          <div
            key={p.id}
            className={`rounded-md border p-2 transition-all duration-300 ${
              phase === p.id
                ? 'scale-[1.03] border-indigo-400 bg-indigo-50 shadow-sm dark:border-indigo-400/70 dark:bg-indigo-500/15'
                : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950'
            }`}
          >
            <div className="text-[12px] font-semibold">{p.label}</div>
            <div className="mt-1 text-[11px] leading-snug text-zinc-500">{p.desc}</div>
            <div className="mt-1.5 text-[10px] font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">≈ {p.analogy}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col gap-2 rounded-md border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="font-mono text-[11px] text-zinc-500">{'<Counter />'}</div>
          <div className="flex items-baseline gap-4 font-mono">
            <span>
              count: <b className="text-lg">{count}</b>
            </span>
            <span className="text-zinc-500">
              ref (tampil): <b>{refShown}</b>
            </span>
          </div>
          <div className="text-[11px] text-zinc-500">jumlah render: {renders}</div>
          <div className="flex gap-1.5">
            <button type="button" className="btn-primary px-2 py-1 font-mono text-[12px]" onClick={runSetState} disabled={phase !== 'idle'}>
              setCount(c + 1)
            </button>
            <button type="button" className="btn px-2 py-1 font-mono text-[12px]" onClick={bumpRef}>
              ref.current++
            </button>
          </div>
        </div>
        <ol className="max-h-40 space-y-1 overflow-auto rounded-md border border-zinc-200 bg-white p-2 font-mono text-[11px] dark:border-zinc-800 dark:bg-zinc-950">
          {log.map((l, i) => (
            <li key={`${l}-${i}`} className={i === 0 ? 'text-zinc-900 dark:text-white' : 'text-zinc-400'}>
              {l}
            </li>
          ))}
        </ol>
      </div>
    </Figure>
  );
}

const HOOKS = [
  { name: 'useState', stores: 'nilai state', rerender: 'Ya', when: 'Data yang tampil di UI dan bisa berubah' },
  { name: 'useEffect', stores: '— (efek samping)', rerender: '—', when: 'Sinkron dengan luar: fetch, subscription, timer. Return = cleanup' },
  { name: 'useMemo', stores: 'HASIL hitungan', rerender: 'Tidak', when: 'Hitungan mahal; dihitung ulang hanya saat deps berubah' },
  { name: 'useCallback', stores: 'FUNGSI', rerender: 'Tidak', when: 'Fungsi yang dioper ke child ber-React.memo / jadi deps effect' },
  { name: 'useRef', stores: '.current (mutable)', rerender: 'Tidak', when: 'Referensi DOM, timer id, nilai sebelumnya' },
  { name: 'React.memo', stores: 'hasil render komponen', rerender: 'Skip jika props sama', when: 'Komponen berat yang props-nya jarang berubah' },
];

export function HooksTable() {
  return (
    <Figure title="Hooks: menyimpan apa? memicu render?">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[12px]">
          <thead className="text-zinc-500">
            <tr>
              <th className="py-1 pr-3 font-medium">Hook</th>
              <th className="py-1 pr-3 font-medium">Menyimpan</th>
              <th className="py-1 pr-3 font-medium">Ubah nilai → render?</th>
              <th className="py-1 font-medium">Kapan dipakai</th>
            </tr>
          </thead>
          <tbody>
            {HOOKS.map(h => (
              <tr key={h.name} className="border-t border-zinc-200 dark:border-zinc-800">
                <td className="py-1.5 pr-3 font-mono font-semibold">{h.name}</td>
                <td className="py-1.5 pr-3">{h.stores}</td>
                <td className={`py-1.5 pr-3 ${h.rerender === 'Ya' ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500'}`}>{h.rerender}</td>
                <td className="py-1.5 text-zinc-600 dark:text-zinc-400">{h.when}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Figure>
  );
}
