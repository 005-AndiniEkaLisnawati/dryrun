import { Mascot } from '@/components/brand/Mascot';

export function MissingContent({ file }: { file: string }) {
  return (
    <div className="panel mx-auto flex max-w-xl flex-col items-center px-6 py-10 text-center text-sm text-zinc-600 dark:text-zinc-400">
      <Mascot mood="sleepy" size={120} className="text-indigo-950" />
      <p className="display mt-4 text-4xl">Materi belum tersedia</p>
      <p className="mt-1 max-w-md">
        Dru belum menemukan file <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">content/default/{file}</code>. Tambahkan file tersebut ke folder{' '}
        <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">content/</code> lalu deploy ulang.
      </p>
    </div>
  );
}
