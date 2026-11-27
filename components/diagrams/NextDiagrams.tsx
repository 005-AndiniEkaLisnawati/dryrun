'use client';

import { useState } from 'react';
import { Arrow, Figure, Pill, WarnBadge } from './primitives';

export function ServerClientBoundary() {
  return (
    <Figure title="Batas Server Component ↔ Client Component">
      <div className="grid gap-0 md:grid-cols-[1fr_auto_1fr]">
        <div className="rounded-md border border-emerald-300 bg-emerald-50/60 p-3 dark:border-emerald-500/40 dark:bg-emerald-500/10">
          <div className="mb-1 text-[12px] font-semibold text-emerald-800 dark:text-emerald-300">🖥️ SERVER (default di app/)</div>
          <ul className="space-y-1 text-[12px] text-zinc-700 dark:text-zinc-300">
            <li>✓ <code className="font-mono">async</code> + <code className="font-mono">await fetch()</code> langsung</li>
            <li>✓ Akses DB, env rahasia, file system</li>
            <li>✓ 0 KB JavaScript dikirim ke browser</li>
            <li className="text-red-600 dark:text-red-400">✗ useState, useEffect, onClick, window</li>
          </ul>
          <pre className="mt-2 rounded bg-white/70 p-2 font-mono text-[11px] dark:bg-zinc-950/60">{'// app/page.tsx\nexport default async function Page() {\n  const data = await getData();\n  return <LikeButton initial={data.likes} />;\n}'}</pre>
        </div>
        <div className="relative flex items-center justify-center px-3 py-3 md:py-0">
          <div className="absolute inset-y-0 left-1/2 hidden border-l-2 border-dashed border-zinc-400 md:block" />
          <span className="relative rounded-md border border-zinc-300 bg-white px-2 py-1 font-mono text-[11px] font-semibold shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
            &apos;use client&apos;
          </span>
        </div>
        <div className="rounded-md border border-sky-300 bg-sky-50/60 p-3 dark:border-sky-500/40 dark:bg-sky-500/10">
          <div className="mb-1 text-[12px] font-semibold text-sky-800 dark:text-sky-300">🌐 CLIENT (browser + pre-render)</div>
          <ul className="space-y-1 text-[12px] text-zinc-700 dark:text-zinc-300">
            <li>✓ useState, useEffect, event handler</li>
            <li>✓ Browser API (localStorage, window)</li>
            <li>✓ useRouter / useSearchParams dari next/navigation</li>
            <li className="text-red-600 dark:text-red-400">✗ Secret env (hanya NEXT_PUBLIC_)</li>
          </ul>
          <pre className="mt-2 rounded bg-white/70 p-2 font-mono text-[11px] dark:bg-zinc-950/60">{"'use client';\nexport function LikeButton({ initial }) {\n  const [n, setN] = useState(initial);\n  return <button onClick={() => setN(n + 1)}>{n}</button>;\n}"}</pre>
        </div>
      </div>
      <p className="mt-3 text-[12px] text-zinc-600 dark:text-zinc-400">
        Server <b>boleh</b> merender Client Component dan mengoper props yang <b>serializable</b> (string, number, object biasa, dsb.; fungsi biasa tidak bisa, kecuali Server Action). Client
        Component tidak bisa meng-import Server Component, tapi bisa menerimanya sebagai <code className="font-mono">children</code>.
      </p>
    </Figure>
  );
}

export function ParamsPromiseFlow() {
  return (
    <Figure title="Alur params pada dynamic route" badge={<WarnBadge>Next 15+: params = Promise</WarnBadge>}>
      <div className="flex flex-wrap items-center gap-2">
        <Pill>URL /users/42</Pill>
        <Arrow />
        <Pill tone="violet">app/users/[id]/page.tsx</Pill>
        <Arrow />
        <Pill tone="amber">params: Promise&lt;{'{ id: string }'}&gt;</Pill>
        <Arrow />
        <Pill tone="green">const {'{ id }'} = await params</Pill>
        <Arrow />
        <Pill>&apos;42&apos; (string!)</Pill>
      </div>
      <div className="mt-3 grid gap-2 text-[12px] sm:grid-cols-3">
        <div className="rounded-md border border-red-200 bg-red-50 p-2 dark:border-red-500/30 dark:bg-red-500/10">
          <b>✗ Cara lama (≤14)</b>
          <pre className="mt-1 font-mono text-[11px]">{'const { id } = params;'}</pre>
        </div>
        <div className="rounded-md border border-emerald-200 bg-emerald-50 p-2 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <b>✓ Server Component</b>
          <pre className="mt-1 font-mono text-[11px]">{'const { id } = await params;'}</pre>
        </div>
        <div className="rounded-md border border-sky-200 bg-sky-50 p-2 dark:border-sky-500/30 dark:bg-sky-500/10">
          <b>✓ Client Component</b>
          <pre className="mt-1 font-mono text-[11px]">{'const { id } = use(params);\n// atau useParams()'}</pre>
        </div>
      </div>
      <p className="mt-2 text-[12px] text-zinc-500">Berlaku juga untuk <code className="font-mono">searchParams</code>. Nilai dari URL selalu <b>string</b>, jadi ubah ke angka dengan <code className="font-mono">Number(id)</code>.</p>
    </Figure>
  );
}

export function FetchCachingToggle() {
  const [v, setV] = useState<'14' | '15'>('15');
  return (
    <Figure title="Perilaku cache fetch()" badge={<WarnBadge>Berubah di Next 15</WarnBadge>}>
      <div className="mb-3 inline-flex rounded-md border border-zinc-200 p-0.5 dark:border-zinc-800">
        {(['14', '15'] as const).map(x => (
          <button
            key={x}
            type="button"
            onClick={() => setV(x)}
            className={`rounded px-3 py-1 text-[12px] font-medium ${v === x ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'text-zinc-500'}`}
          >
            {x === '14' ? 'Next 14' : 'Next 15–16'}
          </button>
        ))}
      </div>
      {v === '14' ? (
        <div className="rounded-md border border-zinc-200 bg-white p-3 text-[13px] dark:border-zinc-800 dark:bg-zinc-950">
          <code className="font-mono">fetch(url)</code> → <b>DI-CACHE secara default</b> (perilaku <code className="font-mono">force-cache</code>). Sering bikin bingung: &quot;kenapa datanya tidak berubah?&quot;
        </div>
      ) : (
        <div className="space-y-2 text-[13px]">
          <div className="rounded-md border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
            <code className="font-mono">fetch(url)</code> → <b>TIDAK di-cache secara default</b>. Kalau ingin cache, harus diminta sendiri:
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <OptIn code="fetch(url, { cache: 'force-cache' })" label="Cache permanen" />
            <OptIn code="fetch(url, { next: { revalidate: 60 } })" label="ISR: refresh tiap 60 detik" />
            <OptIn code="'use cache'" label="Cache Components (Next 16, perlu cacheComponents: true)" />
          </div>
          <div className="text-[12px] text-zinc-500">
            Selalu fresh secara eksplisit: <code className="font-mono">{"{ cache: 'no-store' }"}</code>. Route Handler GET juga tidak di-cache secara default.
          </div>
        </div>
      )}
    </Figure>
  );
}

function OptIn({ code, label }: { code: string; label: string }) {
  return (
    <div className="rounded-md border border-emerald-200 bg-emerald-50/70 p-2 dark:border-emerald-500/30 dark:bg-emerald-500/10">
      <div className="font-mono text-[11px] break-all">{code}</div>
      <div className="mt-1 text-[11px] text-zinc-600 dark:text-zinc-400">{label}</div>
    </div>
  );
}

export function MiddlewareToProxy() {
  return (
    <Figure title="middleware.ts → proxy.ts" badge={<WarnBadge>Next 16: middleware DEPRECATED, diganti proxy</WarnBadge>}>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="overflow-hidden rounded-md border border-red-200 dark:border-red-500/30">
          <div className="bg-red-50 px-2 py-1 font-mono text-[11px] text-red-800 line-through dark:bg-red-500/10 dark:text-red-300">middleware.ts (Next ≤15)</div>
          <pre className="bg-white p-2 font-mono text-[11px] dark:bg-zinc-950">{`import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  if (!request.cookies.has('session'))
    return NextResponse.redirect(new URL('/login', request.url));
}`}</pre>
        </div>
        <div className="overflow-hidden rounded-md border border-emerald-300 dark:border-emerald-500/40">
          <div className="bg-emerald-50 px-2 py-1 font-mono text-[11px] font-semibold text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">proxy.ts (Next 16)</div>
          <pre className="bg-white p-2 font-mono text-[11px] dark:bg-zinc-950">{`import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  if (!request.cookies.has('session'))
    return NextResponse.redirect(new URL('/login', request.url));
}`}</pre>
        </div>
      </div>
      <ul className="mt-3 space-y-1 text-[12px] text-zinc-600 dark:text-zinc-400">
        <li>
          • Yang berubah hanya <b>nama file + nama fungsi</b>. Fungsinya sama: jalan <b>sebelum</b> request sampai ke route (cek auth, redirect, rewrite, header).
        </li>
        <li>
          • Di Next 16, proxy default berjalan di runtime <b>Node.js</b>. Codemod: <code className="font-mono">npx @next/codemod@canary middleware-to-proxy .</code>
        </li>
        <li>• Kalau soal menyebut &quot;Next 15&quot;, jawabannya tetap <code className="font-mono">middleware.ts</code>.</li>
      </ul>
    </Figure>
  );
}
