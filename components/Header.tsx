'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { ArrowRight, Moon, Sun, Timer } from 'lucide-react';
import { writeKey } from '@/lib/storage';
import { Mascot } from '@/components/brand/Mascot';

const NAV = [
  { href: '/', label: 'Overview' },
  { href: '/cheatsheet', label: 'Cheat Sheet' },
  { href: '/quiz', label: 'Kuis' },
  { href: '/case', label: 'Studi Kasus' },
  { href: '/english', label: 'English' },
  { href: '/coding', label: 'Coding' },
  { href: '/session', label: 'Sesi Baru' },
];

export function Header({ deadline }: { deadline: { iso: string; label: string } | null }) {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/85 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/85">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:ring-indigo-500/20">
            <Mascot size={22} animated={false} title="DryRun" className="text-indigo-950" />
          </span>
          <span>
            Dry<span className="text-indigo-600 dark:text-indigo-300">Run</span>
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          {deadline && <Countdown iso={deadline.iso} />}
          <Link href="/quiz" className="btn-primary hidden sm:inline-flex">
            Mulai Kuis Sekarang <ArrowRight className="size-4" />
          </Link>
          <ThemeToggle />
        </div>
      </div>
      <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6" aria-label="Navigasi utama">
        {NAV.map(item => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 text-sm transition-colors ${
                active
                  ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

function ThemeToggle() {
  return (
    <button
      type="button"
      className="btn px-2"
      aria-label="Ganti tema terang/gelap"
      onClick={() => {
        const dark = !document.documentElement.classList.contains('dark');
        document.documentElement.classList.toggle('dark', dark);
        writeKey('dryrun.theme', dark ? 'dark' : 'light');
      }}
    >
      <Sun className="size-4 hidden dark:block" />
      <Moon className="size-4 dark:hidden" />
    </button>
  );
}

/* ---------- countdown ---------- */

function subscribeSecond(cb: () => void) {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
}

function Countdown({ iso }: { iso: string }) {
  const now = useSyncExternalStore(
    subscribeSecond,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
  if (now === null) return null;
  const diff = Math.floor(new Date(iso).getTime() / 1000) - now;
  const over = diff <= 0;
  const h = Math.floor(Math.abs(diff) / 3600);
  const m = Math.floor((Math.abs(diff) % 3600) / 60);
  const s = Math.abs(diff) % 60;
  const urgent = !over && diff < 2 * 3600;
  return (
    <div
      className={`flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-xs tabular-nums ${
        over
          ? 'border-zinc-300 text-zinc-500 dark:border-zinc-700'
          : urgent
            ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300'
            : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300'
      }`}
      title="Batas link pre-assessment (dari README)"
    >
      <Timer className="size-3.5" />
      {over ? 'Link kedaluwarsa' : `${h}j ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}d`}
    </div>
  );
}
