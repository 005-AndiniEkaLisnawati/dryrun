import type { Metadata } from 'next';
import { Archivo, Geist_Mono } from 'next/font/google';
import { Header } from '@/components/Header';
import { DruChat } from '@/components/brand/DruChat';
import { loadReadme } from '@/lib/content';
import './globals.css';

const archivo = Archivo({ variable: '--font-archivo', subsets: ['latin'], axes: ['wdth'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'DryRun', template: '%s · DryRun' },
  description: 'Tempat latihan sebelum assessment kerja: cheat sheet visual, kuis, studi kasus, dan drill coding.',
};

// Set tema sebelum paint agar tidak berkedip.
const themeScript = `try{var t=localStorage.getItem('dryrun.theme');var d=t?JSON.parse(t)==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d)}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const readme = loadReadme();
  return (
    <html lang="id" suppressHydrationWarning className={`${archivo.variable} ${geistMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans">
        <Header deadline={readme?.deadline ?? null} />
        <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-10 sm:px-6">{children}</main>
        <DruChat />
      </body>
    </html>
  );
}
