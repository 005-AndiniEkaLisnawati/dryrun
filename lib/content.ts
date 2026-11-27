import fs from 'node:fs';
import path from 'node:path';
import { parseQuiz, type QuizParseResult } from './parse-quiz';
import {
  parseCaseStudy,
  parseCheatSheet,
  parseDeadline,
  parseDrill,
  parseEnglish,
  splitByHeading,
  type CodingDrill,
} from './parse-content';

/** Folder materi pribadi (di-ignore git). */
export const CONTENT_DIR = path.join(process.cwd(), 'content', 'assessment-prep-agit');
/** Template bawaan yang ikut ter-commit. */
export const EXAMPLE_FILE = path.join(process.cwd(), 'examples', 'sample-assessment.md');

export const FILES = {
  readme: 'README.md',
  cheatsheet: '01-materi-ringkas.md',
  quiz: '02-soal-pilihan-ganda.md',
  caseStudy: '03-studi-kasus-nextjs.md',
  english: '04-english-interview.md',
} as const;

function read(file: string): string | null {
  try {
    return fs.readFileSync(path.join(CONTENT_DIR, file), 'utf8');
  } catch {
    return null;
  }
}

export function hasLocalContent(): boolean {
  return fs.existsSync(CONTENT_DIR);
}

export function readExample(): string {
  try {
    return fs.readFileSync(EXAMPLE_FILE, 'utf8');
  } catch {
    return '';
  }
}

export function loadReadme() {
  const md = read(FILES.readme);
  return md ? { markdown: md, deadline: parseDeadline(md) } : null;
}

export function loadCheatSheet() {
  const md = read(FILES.cheatsheet);
  if (md) return { source: 'local' as const, markdown: md, parsed: parseCheatSheet(md) };
  // fallback: bagian "Cheat Sheet" dari contoh
  const ex = readExample();
  const section = splitByHeading(ex, 2).sections.find(s => /cheat\s*sheet/i.test(s.title));
  return { source: 'example' as const, markdown: section?.body ?? '', parsed: null };
}

export interface QuizSource {
  id: string;
  title: string;
  source: 'local' | 'example';
  markdown: string;
  result: QuizParseResult;
}

export function loadQuiz(): QuizSource {
  const md = read(FILES.quiz);
  if (md) {
    return { id: 'local-agit', title: 'Materi AGIT — Front-end (Next.js)', source: 'local', markdown: md, result: parseQuiz(md) };
  }
  const ex = readExample();
  return { id: 'example', title: 'Contoh bawaan', source: 'example', markdown: ex, result: parseQuiz(ex) };
}

export function loadCaseStudy() {
  const md = read(FILES.caseStudy);
  return md ? parseCaseStudy(md) : null;
}

export function loadEnglish() {
  const md = read(FILES.english);
  return md ? parseEnglish(md) : null;
}

export function loadDrills(): CodingDrill[] {
  const dir = path.join(CONTENT_DIR, 'coding', 'exercises');
  try {
    return fs
      .readdirSync(dir)
      .filter(f => f.endsWith('.js'))
      .sort()
      .map(f => parseDrill(f, fs.readFileSync(path.join(dir, f), 'utf8')));
  } catch {
    return [];
  }
}

/** Ringkasan untuk halaman overview & validasi. */
export function contentStatus() {
  return Object.entries(FILES).map(([key, file]) => ({ key, file, exists: read(file) !== null }));
}
