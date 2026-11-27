export function MissingContent({ file }: { file: string }) {
  return (
    <div className="panel mx-auto max-w-xl p-6 text-sm text-zinc-600 dark:text-zinc-400">
      <p className="font-medium text-zinc-900 dark:text-zinc-100">Materi belum tersedia</p>
      <p className="mt-1">
        File <code className="font-mono">content/assessment-prep-agit/{file}</code> tidak ditemukan. Folder <code className="font-mono">content/</code> tidak ikut
        ter-commit, jadi salin materi pribadimu ke sana.
      </p>
    </div>
  );
}
