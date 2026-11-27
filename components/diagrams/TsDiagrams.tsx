'use client';

import { useState } from 'react';
import { Figure } from './primitives';

type Field = { name: string; type: string };
const USER: Field[] = [
  { name: 'id', type: 'number' },
  { name: 'name', type: 'string' },
  { name: 'email', type: 'string' },
  { name: 'password', type: 'string' },
];

type Mode = 'Partial' | 'Required' | 'Pick' | 'Omit' | 'Readonly';

const MODES: { mode: Mode; expr: string; note: string }[] = [
  { mode: 'Partial', expr: 'Partial<User>', note: 'Semua properti jadi opsional (?), cocok untuk form edit / PATCH.' },
  { mode: 'Required', expr: 'Required<User>', note: 'Kebalikan Partial: semua properti wajib.' },
  { mode: 'Pick', expr: "Pick<User, 'id' | 'name'>", note: 'AMBIL hanya key yang disebut.' },
  { mode: 'Omit', expr: "Omit<User, 'password'>", note: 'BUANG key yang disebut, misalnya data user yang aman dikirim ke client.' },
  { mode: 'Readonly', expr: 'Readonly<User>', note: 'Semua properti tidak bisa diubah setelah dibuat.' },
];

export function UtilityTypesDiagram() {
  const [mode, setMode] = useState<Mode>('Omit');
  const current = MODES.find(m => m.mode === mode)!;
  const fields = USER.map(f => {
    const dropped = (mode === 'Pick' && !['id', 'name'].includes(f.name)) || (mode === 'Omit' && f.name === 'password');
    return { ...f, dropped, optional: mode === 'Partial', readonly: mode === 'Readonly' };
  });
  return (
    <Figure title="Utility Types — klik untuk melihat hasilnya">
      <div className="mb-3 flex flex-wrap gap-1.5">
        {MODES.map(m => (
          <button
            key={m.mode}
            type="button"
            onClick={() => setMode(m.mode)}
            className={`rounded-md border px-2 py-1 font-mono text-[12px] ${
              mode === m.mode
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900'
                : 'border-zinc-200 bg-white hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-800'
            }`}
          >
            {m.mode}
          </button>
        ))}
      </div>
      <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <TypeBox title="interface User" fields={USER.map(f => ({ ...f, dropped: false, optional: false, readonly: false }))} />
        <div className="text-center font-mono text-[12px] text-zinc-500">
          {current.expr}
          <div className="text-lg">→</div>
        </div>
        <TypeBox title="hasil" fields={fields} highlight />
      </div>
      <p className="mt-3 text-[13px] text-zinc-600 dark:text-zinc-400">{current.note}</p>
      <div className="mt-3 rounded-md border border-zinc-200 bg-white p-3 font-mono text-[12px] dark:border-zinc-800 dark:bg-zinc-950">
        <span className="text-zinc-500">{'// Narrowing:'}</span> <span className="text-violet-600 dark:text-violet-400">unknown</span> → cek{' '}
        <span className="text-sky-600 dark:text-sky-400">typeof x === &apos;string&apos;</span> → aman dipakai sebagai{' '}
        <span className="text-emerald-600 dark:text-emerald-400">string</span>
      </div>
    </Figure>
  );
}

function TypeBox({ title, fields, highlight }: { title: string; fields: (Field & { dropped: boolean; optional: boolean; readonly: boolean })[]; highlight?: boolean }) {
  return (
    <div className={`rounded-md border bg-white p-2 font-mono text-[12px] dark:bg-zinc-950 ${highlight ? 'border-indigo-300 dark:border-indigo-500/50' : 'border-zinc-200 dark:border-zinc-800'}`}>
      <div className="mb-1 text-zinc-500">{title} {'{'}</div>
      {fields.map(f => (
        <div
          key={f.name}
          className={`ml-3 rounded px-1 transition-all ${f.dropped ? 'text-zinc-300 line-through dark:text-zinc-700' : ''}`}
        >
          {f.readonly && <span className="text-amber-600 dark:text-amber-400">readonly </span>}
          {f.name}
          {f.optional && <span className="text-violet-600 dark:text-violet-400">?</span>}: <span className="text-sky-600 dark:text-sky-400">{f.type}</span>;
        </div>
      ))}
      <div className="text-zinc-500">{'}'}</div>
    </div>
  );
}
