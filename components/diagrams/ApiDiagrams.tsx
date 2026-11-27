'use client';

import { useState } from 'react';
import { Figure, StepControls } from './primitives';

/* ---------------- Request–Response sequence ---------------- */

const LANES = ['Browser (React)', 'API Server', 'Database'];
const MSGS: { from: number; to: number; label: string; tone: 'req' | 'res' | 'err' }[] = [
  { from: 0, to: 1, label: 'GET /api/users?page=1 · Authorization: Bearer <token>', tone: 'req' },
  { from: 1, to: 1, label: 'Validasi token, cek izin (401 / 403?)', tone: 'req' },
  { from: 1, to: 2, label: 'SELECT … LIMIT 10', tone: 'req' },
  { from: 2, to: 1, label: 'rows', tone: 'res' },
  { from: 1, to: 0, label: '200 OK · Content-Type: application/json · [{…}]', tone: 'res' },
  { from: 0, to: 0, label: 'if (!res.ok) throw … → setUsers(await res.json())', tone: 'req' },
];

export function RequestResponseDiagram() {
  return (
    <Figure title="Alur Request → Response">
      <div className="relative">
        <div className="grid grid-cols-6 text-center text-[11px] font-semibold">
          {LANES.map(l => (
            <div key={l} className="col-span-2 mx-1 rounded-md border border-zinc-300 bg-white py-1 dark:border-zinc-700 dark:bg-zinc-950">
              {l}
            </div>
          ))}
        </div>
        <div className="relative mt-1">
          {[1, 3, 5].map(c => (
            <div key={c} className="absolute inset-y-0 border-l border-dashed border-zinc-300 dark:border-zinc-700" style={{ left: `${(c / 6) * 100}%` }} />
          ))}
          <div className="relative space-y-1.5 py-2">
            {MSGS.map((m, i) => {
              const self = m.from === m.to;
              const lo = Math.min(m.from, m.to);
              const hi = Math.max(m.from, m.to);
              const color =
                m.tone === 'res' ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300' : 'border-sky-500 text-sky-700 dark:text-sky-300';
              return (
                <div key={i} className="grid grid-cols-6 items-center">
                  <div
                    style={{ gridColumn: self ? `${2 * lo + 1} / ${2 * lo + 3}` : `${2 * lo + 2} / ${2 * hi + 2}` }}
                    className={`relative mx-0.5 ${self ? 'text-center' : ''}`}
                  >
                    <div className={`truncate rounded bg-white/90 px-1 text-[10.5px] font-mono dark:bg-zinc-950/90 ${color}`} title={m.label}>
                      {m.label}
                    </div>
                    {!self && (
                      <div className={`relative h-0 border-t-2 ${color}`}>
                        <span className={`absolute -top-[9px] text-[12px] ${m.from < m.to ? 'right-0' : 'left-0'}`}>{m.from < m.to ? '▶' : '◀'}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <p className="mt-1 text-[12px] text-zinc-500">
        Ingat: <code className="font-mono">fetch</code> hanya reject kalau <b>network error</b>. Status 4xx/5xx tetap resolve dengan <code className="font-mono">res.ok === false</code>.
      </p>
    </Figure>
  );
}

/* ---------------- Status codes ---------------- */

const CODES: { code: number; name: string; meaning: string }[] = [
  { code: 200, name: 'OK', meaning: 'Sukses (GET/PUT/PATCH).' },
  { code: 201, name: 'Created', meaning: 'Resource baru dibuat (POST).' },
  { code: 204, name: 'No Content', meaning: 'Sukses tanpa body (sering untuk DELETE). Jangan panggil res.json()!' },
  { code: 400, name: 'Bad Request', meaning: 'Request salah format / parameter tidak valid.' },
  { code: 401, name: 'Unauthorized', meaning: 'Belum login / token invalid atau expired → refresh token atau logout.' },
  { code: 403, name: 'Forbidden', meaning: 'Sudah login, tapi tidak punya izin → tampilkan "akses ditolak".' },
  { code: 404, name: 'Not Found', meaning: 'Resource tidak ada → di Next: notFound().' },
  { code: 409, name: 'Conflict', meaning: 'Bentrok dengan state sekarang (mis. email sudah terdaftar).' },
  { code: 422, name: 'Unprocessable', meaning: 'Format benar tapi validasi gagal → tampilkan error per field.' },
  { code: 500, name: 'Internal Error', meaning: 'Bug di server → tampilkan pesan umum + tombol retry.' },
];

export function StatusCodeGrid() {
  const [sel, setSel] = useState(401);
  const current = CODES.find(c => c.code === sel)!;
  const tone = (c: number) =>
    c < 300
      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300'
      : c < 500
        ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300'
        : 'border-red-300 bg-red-50 text-red-800 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300';
  return (
    <Figure title="HTTP Status Codes — klik kodenya">
      <div className="flex flex-wrap gap-1.5">
        {CODES.map(c => (
          <button
            key={c.code}
            type="button"
            onClick={() => setSel(c.code)}
            className={`rounded-md border px-2 py-1 font-mono text-[12px] transition ${tone(c.code)} ${sel === c.code ? 'ring-2 ring-zinc-900 dark:ring-white' : ''}`}
          >
            {c.code}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded-md border border-zinc-200 bg-white p-3 text-[13px] dark:border-zinc-800 dark:bg-zinc-950">
        <b className="font-mono">
          {current.code} {current.name}
        </b>{' '}
        — {current.meaning}
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-zinc-500">
        <span>🟢 2xx sukses</span>
        <span>🟡 4xx salah klien</span>
        <span>🔴 5xx salah server</span>
      </div>
    </Figure>
  );
}

/* ---------------- Token lifecycle ---------------- */

type TokenState = 'none' | 'valid' | 'expired' | 'new';
const TOKEN_STEPS: { title: string; req: string; res: string; access: TokenState; refresh: TokenState; note: string }[] = [
  { title: 'Login', req: 'POST /auth/login { email, password }', res: '200 · Set-Cookie: refresh (HttpOnly) + access token', access: 'new', refresh: 'new', note: 'Server memberi 2 token. Access token umurnya pendek (contoh: 15 menit), refresh token panjang (contoh: 7 hari).' },
  { title: 'Request normal', req: 'GET /api/profile · Bearer <access>', res: '200 OK', access: 'valid', refresh: 'valid', note: 'Setiap request API membawa access token.' },
  { title: 'Access token expired', req: 'GET /api/profile · Bearer <access lama>', res: '401 Unauthorized', access: 'expired', refresh: 'valid', note: '15 menit lewat, server menolak dengan 401 (bukan 403!).' },
  { title: 'Refresh', req: 'POST /auth/refresh (cookie refresh dikirim otomatis)', res: '200 · access token BARU', access: 'new', refresh: 'valid', note: 'Klien minta access token baru tanpa login ulang. Banyak sistem sekaligus merotasi refresh token.' },
  { title: 'Ulangi request', req: 'GET /api/profile · Bearer <access baru>', res: '200 OK', access: 'valid', refresh: 'valid', note: 'Request yang tadi gagal diulang otomatis (biasanya lewat interceptor).' },
  { title: 'Refresh expired', req: 'POST /auth/refresh', res: '401 → logout → redirect /login', access: 'expired', refresh: 'expired', note: 'Refresh token habis atau dicabut, jadi user harus login lagi.' },
];

const TOKEN_TONE: Record<TokenState, string> = {
  none: 'bg-zinc-200 text-zinc-500 dark:bg-zinc-800',
  valid: 'bg-emerald-500 text-white',
  new: 'bg-sky-500 text-white',
  expired: 'bg-red-500 text-white',
};
const TOKEN_LABEL: Record<TokenState, string> = { none: '—', valid: 'valid', new: 'baru', expired: 'expired' };

export function TokenLifecycle() {
  const [step, setStep] = useState(0);
  const s = TOKEN_STEPS[step];
  return (
    <Figure title="Siklus Access Token & Refresh Token (JWT)">
      <ol className="mb-3 flex flex-wrap gap-1">
        {TOKEN_STEPS.map((t, i) => (
          <li key={t.title}>
            <button
              type="button"
              onClick={() => setStep(i)}
              className={`rounded-full border px-2 py-0.5 text-[11px] ${
                i === step
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900'
                  : i < step
                    ? 'border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300'
                    : 'border-zinc-200 text-zinc-400 dark:border-zinc-800'
              }`}
            >
              {i + 1}. {t.title}
            </button>
          </li>
        ))}
      </ol>
      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <div className="space-y-1.5 font-mono text-[12px]">
          <div className="rounded-md border border-sky-200 bg-white px-2 py-1.5 dark:border-sky-500/30 dark:bg-zinc-950">
            <span className="text-sky-600 dark:text-sky-400">→ </span>
            {s.req}
          </div>
          <div className={`rounded-md border bg-white px-2 py-1.5 dark:bg-zinc-950 ${s.res.startsWith('401') ? 'border-red-300 dark:border-red-500/40' : 'border-emerald-200 dark:border-emerald-500/30'}`}>
            <span className={s.res.startsWith('401') ? 'text-red-600' : 'text-emerald-600 dark:text-emerald-400'}>← </span>
            {s.res}
          </div>
        </div>
        <div className="flex gap-2 md:flex-col">
          {(['access', 'refresh'] as const).map(k => (
            <div key={k} className="flex items-center gap-2 text-[12px]">
              <span className="w-16 text-zinc-500">{k === 'access' ? 'Access' : 'Refresh'}</span>
              <span className={`rounded px-2 py-0.5 font-mono text-[11px] ${TOKEN_TONE[s[k]]}`}>{TOKEN_LABEL[s[k]]}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-zinc-700 dark:text-zinc-300">{s.note}</p>
        <StepControls step={step} total={TOKEN_STEPS.length} onChange={setStep} />
      </div>
      <p className="mt-2 text-[12px] text-zinc-500">
        JWT = <code className="font-mono">header.payload.signature</code>. Payload hanya di-encode base64url (<b>bukan dienkripsi</b>), jadi siapa pun bisa membacanya. Signature mencegah payload diubah.
      </p>
    </Figure>
  );
}
