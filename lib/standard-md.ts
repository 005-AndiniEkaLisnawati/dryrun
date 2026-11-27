import type { Question } from './parse-quiz';

/**
 * Format .md standar DryRun — bisa di-import kembali oleh parser yang sama.
 * Dipakai untuk Export .md dan sebagai format output Auto-Generate.
 */
export function toStandardMarkdown(opts: {
  title: string;
  position?: string;
  qualifications?: string;
  cheatSheet?: string;
  questions: Question[];
}): string {
  const out: string[] = [`# ${opts.title}`, ''];
  if (opts.position) out.push(`> **Posisi:** ${opts.position}`);
  if (opts.qualifications) {
    out.push('> **Kualifikasi:**');
    for (const l of opts.qualifications.trim().split('\n')) out.push(`> ${l}`);
  }
  if (opts.position || opts.qualifications) out.push('');

  if (opts.cheatSheet?.trim()) {
    out.push('## Cheat Sheet', '', opts.cheatSheet.trim(), '');
  }

  out.push('## Soal Pilihan Ganda', '');
  // kelompokkan per section, pertahankan urutan kemunculan
  const sections: string[] = [];
  for (const q of opts.questions) if (!sections.includes(q.section)) sections.push(q.section);
  sections.forEach((section, i) => {
    const qs = opts.questions.filter(q => q.section === section);
    const ids = qs.map(q => q.id);
    out.push(`### ${String.fromCharCode(65 + i)}. ${section} (${Math.min(...ids)}–${Math.max(...ids)})`, '');
    for (const q of qs) {
      out.push(`**${q.id}.** ${q.prompt}`);
      for (const o of q.options) out.push(`${o.key}. ${o.text}`);
      out.push('');
    }
  });

  out.push('---', '', '## Kunci & Pembahasan', '', '| No | Jawaban | Pembahasan |', '|---|---|---|');
  for (const q of opts.questions) {
    out.push(`| ${q.id} | ${q.answer ?? '?'} | ${q.explanation.replace(/\n/g, ' ').replace(/\|/g, '\\|')} |`);
  }
  out.push('');
  return out.join('\n');
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function fileSlug(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'dryrun'
  );
}

/** Prompt untuk Auto-Generate (dipakai API route & tombol "Copy Prompt"). */
export function buildGeneratePrompt(position: string, qualifications: string, count = 30): string {
  return `Kamu adalah engineer senior yang menyiapkan kandidat untuk pre-assessment teknis.

POSISI: ${position.trim()}
KUALIFIKASI / JOB DESCRIPTION:
${qualifications.trim()}

Buat materi latihan dalam Bahasa Indonesia (istilah teknis tetap dalam bahasa Inggris), keluarkan HANYA markdown dengan format PERSIS seperti di bawah (tanpa pembuka/penutup, tanpa membungkusnya dalam code fence).

Aturan:
- "## Cheat Sheet": 5–7 sub-bagian "### <Topik>" sesuai kualifikasi, tiap sub-bagian 4–8 bullet singkat yang padat fakta. Tandai hal yang berbeda antar versi dengan ⚠️.
- "## Soal Pilihan Ganda": tepat ${count} soal, dikelompokkan per topik dengan heading "### A. <Topik> (1–n)", "### B. <Topik> (n+1–m)", dst. Nomor soal berurutan mulai 1.
- Setiap soal: baris "**N.** <pertanyaan>", boleh diikuti blok kode, lalu 4 opsi masing-masing di baris sendiri: "A. ...", "B. ...", "C. ...", "D. ...".
- Variasikan posisi jawaban benar (A/B/C/D seimbang). Hanya satu jawaban benar per soal.
- "## Kunci & Pembahasan": tabel "| No | Jawaban | Pembahasan |" berisi semua soal; pembahasan 1–2 kalimat, jelaskan kenapa jawaban benar dan jebakan opsi lain. Jangan pakai karakter "|" di dalam sel.
- Hanya tulis fakta yang kamu yakini akurat. Jangan mengarang info tentang proses rekrutmen perusahaan tertentu.

FORMAT:
# Latihan ${position.trim()}

## Cheat Sheet

### <Topik 1>
- ...

## Soal Pilihan Ganda

### A. <Topik 1> (1–5)

**1.** <pertanyaan>
A. ...
B. ...
C. ...
D. ...

---

## Kunci & Pembahasan

| No | Jawaban | Pembahasan |
|---|---|---|
| 1 | B | ... |
`;
}
