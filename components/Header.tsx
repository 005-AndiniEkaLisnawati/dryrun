'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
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
    <header className="sticky top-0 z-40 border-b-4 border-ink bg-white dark:border-zinc-100 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Mascot size={30} animated={false} title="DryRun" />
          <span className="display text-[2rem] leading-none">
            Dry<span className="text-track">Run</span>
          </span>
        </Link>
        <nav className="ml-4 hidden gap-0.5 lg:flex" aria-label="Navigasi utama">
          <NavLinks pathname={pathname} />
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {deadline && <Countdown iso={deadline.iso} />}
          <ThemeToggle />
        </div>
      </div>
      <nav className="mx-auto flex max-w-6xl gap-0.5 overflow-x-auto px-4 pb-2 sm:px-6 lg:hidden" aria-label="Navigasi utama">
        <NavLinks pathname={pathname} />
      </nav>
    </header>
  );
}

function NavLinks({ pathname }: { pathname: string }) {
  return NAV.map(item => {
    const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? 'page' : undefined}
        style={{ fontVariationSettings: "'wdth' 85" }}
        className={`whitespace-nowrap px-2.5 py-1.5 text-[13px] font-bold uppercase tracking-[0.03em] transition-colors ${
          active ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'text-zinc-500 hover:text-ink dark:text-zinc-400 dark:hover:text-white'
        }`}
      >
        {item.label}
      </Link>
    );
  });
}

function ThemeToggle() {
  return (
    <button
      type="button"
      className="btn size-9 px-0"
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
      className={`flex items-baseline gap-2 px-1 tabular-nums ${over ? 'text-zinc-400' : urgent ? 'urgent-blink text-track' : 'text-ink dark:text-white'}`}
      title="Batas waktu assessment (dari README materi)"
    >
      <span className="label hidden text-track sm:inline">{over ? 'Selesai' : 'Sisa'}</span>
      <span className="text-lg font-extrabold" style={{ fontVariationSettings: "'wdth' 70" }}>
        {over ? '00:00:00' : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`}
      </span>
    </div>
  );
}
