/**
 * Parser soal pilihan ganda dari markdown.
 *
 * Format yang didukung (sama dengan 02-soal-pilihan-ganda.md & format standar DryRun):
 *   ## A. JavaScript (1–12)          ← heading section/topik (level 1–4, huruf + titik)
 *   **1.** Teks soal ...             ← awal soal
 *   ```js ... ```                    ← (opsional) blok kode bagian dari soal
 *   A. opsi B. opsi C. opsi D. opsi  ← opsi boleh satu baris atau satu baris per opsi
 *   # Kunci & Pembahasan             ← heading kunci
 *   | 1 | B | pembahasan |           ← baris tabel kunci
 */

export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface QuizOption {
  key: OptionKey;
  text: string;
}

export interface Question {
  id: number;
  section: string;
  topicKey: string;
  prompt: string;
  options: QuizOption[];
  answer: OptionKey | null;
  explanation: string;
}

export interface QuizParseResult {
  questions: Question[];
  warnings: string[];
}

const SECTION_RE = /^#{1,4}\s+([A-Z])\.\s+(.+?)\s*(?:\(\s*\d+\s*[–—-]\s*\d+\s*\))?\s*$/;
const QUESTION_RE = /^\*\*(\d+)\.\*\*\s?(.*)$/;
const KEY_HEADING_RE = /^#{1,4}\s+.*\b(kunci|answer key)\b/i;
const KEY_ROW_RE = /^\|\s*(\d+)\s*\|\s*\**\s*([A-Ea-e])\s*\**\s*\|(.*)\|\s*$/;
const FENCE_RE = /^\s*(```|~~~)/;
const OPTION_START_RE = /^\s*A[.)]\s/;
const LETTERS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];

/** Memetakan section + isi soal ke id kartu cheat sheet. */
export function classifyTopic(section: string, prompt = ''): string {
  const s = section.toLowerCase();
  if (/next/.test(s)) return 'next'; // cek sebelum JS: "Next.js" mengandung "js"
  if (/typescript|\bts\b/.test(s)) return 'ts';
  if (/javascript|\bjs\b/.test(s)) return 'js';
  if (/react/.test(s)) return 'react';
  if (/css|testing|git|agile|scrum/.test(s) && !/http|auth/.test(s)) return 'css';
  if (/http|rest|api|auth/.test(s) && !/css|git|agile|scrum/.test(s)) return 'api';

  // Section campuran (mis. "HTTP, Auth, CSS, Git, Agile") → klasifikasi per soal
  const p = prompt.toLowerCase();
  if (/\bhttp\b|status|token|cors|auth|login|xss|cookie|endpoint|request/.test(p)) return 'api';
  if (/css|box-sizing|grid|flex|layout|padding|git |git\b|commit|scrum|product owner|sprint|backlog|test/.test(p)) return 'css';
  return slugify(section) || 'umum';
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Memecah teks opsi secara berurutan A → B → C → D (→ E). */
function splitOptions(text: string): QuizOption[] {
  const found: { key: OptionKey; markerStart: number; contentStart: number }[] = [];
  let from = 0;
  for (const key of LETTERS) {
    const re = new RegExp(`(^|\\s)${key}[.)]\\s`, 'g');
    re.lastIndex = from;
    const m = re.exec(text);
    if (!m) break;
    const markerStart = m.index + m[1].length;
    const contentStart = m.index + m[0].length;
    found.push({ key, markerStart, contentStart });
    from = contentStart;
  }
  return found.map((f, i) => ({
    key: f.key,
    text: text.slice(f.contentStart, i + 1 < found.length ? found[i + 1].markerStart : undefined).trim(),
  }));
}

interface RawQuestion {
  id: number;
  section: string;
  lines: string[];
}

export function parseQuiz(markdown: string): QuizParseResult {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const warnings: string[] = [];
  const raw: RawQuestion[] = [];
  const keys = new Map<number, { answer: OptionKey; explanation: string }>();

  const hasKeyHeading = lines.some(l => KEY_HEADING_RE.test(l));
  let inFence = false;
  let inKey = false;
  let section = 'Umum';
  let current: RawQuestion | null = null;

  const close = () => {
    if (current) raw.push(current);
    current = null;
  };

  for (const line of lines) {
    if (FENCE_RE.test(line)) {
      inFence = !inFence;
      if (current) current.lines.push(line);
      continue;
    }
    if (inFence) {
      if (current) current.lines.push(line);
      continue;
    }

    if (KEY_HEADING_RE.test(line)) {
      close();
      inKey = true;
      continue;
    }

    const keyRow = KEY_ROW_RE.exec(line);
    if (keyRow && (inKey || !hasKeyHeading)) {
      const explanation = keyRow[3].trim().replace(/\s*\|\s*$/, '');
      keys.set(Number(keyRow[1]), { answer: keyRow[2].toUpperCase() as OptionKey, explanation });
      continue;
    }
    if (inKey) continue;

    const sec = SECTION_RE.exec(line);
    if (sec) {
      close();
      section = sec[2].trim();
      continue;
    }

    const q = QUESTION_RE.exec(line);
    if (q) {
      close();
      current = { id: Number(q[1]), section, lines: [q[2]] };
      continue;
    }

    if (/^\s*(---+|\*\*\*+)\s*$/.test(line) || /^#{1,6}\s/.test(line)) {
      close();
      continue;
    }

    if (current) current.lines.push(line);
  }
  close();

  const questions: Question[] = raw.map(r => {
    // cari baris awal opsi (di luar blok kode)
    let fence = false;
    let optStart = -1;
    r.lines.forEach((l, i) => {
      if (FENCE_RE.test(l)) fence = !fence;
      else if (!fence && optStart === -1 && i > 0 && OPTION_START_RE.test(l)) optStart = i;
    });
    // Opsi bisa juga di baris pertama setelah teks soal yang pendek, mis. "**1.** Soal? A. x B. y"
    const promptLines = optStart === -1 ? r.lines : r.lines.slice(0, optStart);
    const optionText = optStart === -1 ? '' : r.lines.slice(optStart).join('\n');
    const options = splitOptions(optionText);
    const prompt = promptLines.join('\n').trim();
    const key = keys.get(r.id);

    if (options.length < 2) warnings.push(`Soal ${r.id}: opsi jawaban tidak terbaca (${options.length} opsi).`);
    if (!key) warnings.push(`Soal ${r.id}: kunci jawaban tidak ditemukan.`);
    else if (!options.some(o => o.key === key.answer))
      warnings.push(`Soal ${r.id}: kunci "${key.answer}" tidak ada di daftar opsi.`);

    return {
      id: r.id,
      section: r.section,
      topicKey: classifyTopic(r.section, prompt),
      prompt,
      options,
      answer: key?.answer ?? null,
      explanation: key?.explanation ?? '',
    };
  });

  const ids = new Set(questions.map(q => q.id));
  for (const id of keys.keys()) if (!ids.has(id)) warnings.push(`Kunci nomor ${id} tidak punya soal.`);
  const seen = new Set<number>();
  for (const q of questions) {
    if (seen.has(q.id)) warnings.push(`Nomor soal ${q.id} duplikat.`);
    seen.add(q.id);
  }

  return { questions, warnings };
}
