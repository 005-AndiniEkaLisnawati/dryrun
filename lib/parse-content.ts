/** Parser untuk file materi selain kuis. Pure function — aman dipakai di server & client. */

export interface MdSection {
  title: string;
  body: string;
}

const FENCE_RE = /^\s*(```|~~~)/;

/** Memecah markdown berdasarkan heading level tertentu (mengabaikan isi blok kode). */
export function splitByHeading(markdown: string, level: number): { intro: string; sections: MdSection[] } {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const re = new RegExp(`^#{${level}}\\s+(.+?)\\s*$`);
  const sections: MdSection[] = [];
  const intro: string[] = [];
  let current: { title: string; lines: string[] } | null = null;
  let inFence = false;
  for (const line of lines) {
    if (FENCE_RE.test(line)) inFence = !inFence;
    const m = !inFence ? re.exec(line) : null;
    if (m) {
      if (current) sections.push({ title: current.title, body: current.lines.join('\n').trim() });
      current = { title: m[1], lines: [] };
    } else if (current) current.lines.push(line);
    else intro.push(line);
  }
  if (current) sections.push({ title: current.title, body: current.lines.join('\n').trim() });
  return { intro: intro.join('\n').trim(), sections };
}

/** Menghapus garis pemisah `---` di awal/akhir teks. */
export function trimRules(md: string): string {
  return md.replace(/^(\s*---+\s*\n)+/, '').replace(/(\n\s*---+\s*)+$/, '').trim();
}

/* ------------------------------------------------------------------ */
/* 01-materi-ringkas.md                                                */
/* ------------------------------------------------------------------ */

export interface CheatGroup {
  name: string;
  body: string;
}

export interface CheatSheetParse {
  title: string;
  intro: string;
  groups: CheatGroup[]; // dari bagian "Cheat Sheet 30 Menit" (blok **Nama**)
  deep: MdSection[]; // section ## lain (pendalaman)
}

export function parseCheatSheet(markdown: string): CheatSheetParse {
  const titleMatch = /^#\s+(.+)$/m.exec(markdown);
  const { intro, sections } = splitByHeading(markdown, 2);
  const cheat = sections.find(s => /cheat\s*sheet/i.test(s.title));
  const groups: CheatGroup[] = [];
  if (cheat) {
    let current: { name: string; lines: string[] } | null = null;
    let inFence = false;
    for (const line of cheat.body.split('\n')) {
      if (FENCE_RE.test(line)) inFence = !inFence;
      const m = !inFence ? /^\*\*(.+?)\*\*\s*$/.exec(line) : null;
      if (m) {
        if (current) groups.push({ name: current.name, body: trimRules(current.lines.join('\n')) });
        current = { name: m[1], lines: [] };
      } else if (current) current.lines.push(line);
    }
    if (current) groups.push({ name: current.name, body: trimRules(current.lines.join('\n')) });
  }
  return {
    title: titleMatch?.[1] ?? 'Materi',
    intro: intro.replace(/^#\s+.+$/m, '').trim(),
    groups,
    deep: sections.filter(s => s !== cheat).map(s => ({ title: s.title, body: trimRules(s.body) })),
  };
}

/* ------------------------------------------------------------------ */
/* 03-studi-kasus-nextjs.md                                            */
/* ------------------------------------------------------------------ */

export interface CodeSnippet {
  title: string;
  description: string;
  body: string; // markdown lengkap (teks + blok kode)
}

export interface CaseStudyParse {
  title: string;
  intro: string;
  scenario: string;
  answerIntro: string;
  snippets: CodeSnippet[];
  checklist: string[];
}

export function parseCaseStudy(markdown: string): CaseStudyParse {
  const titleMatch = /^#\s+(.+)$/m.exec(markdown);
  const { intro, sections } = splitByHeading(markdown, 2);
  const scenario = sections.find(s => /^soal/i.test(s.title));
  const answer = sections.find(s => /jawaban|referensi|solution/i.test(s.title));
  const check = sections.find(s => /checklist/i.test(s.title));

  const snippets: CodeSnippet[] = [];
  let answerIntro = '';
  if (answer) {
    const split = splitByHeading(answer.body, 3);
    answerIntro = split.intro;
    for (const s of split.sections) {
      // "`app/x.tsx` — keterangan"
      const m = /^`([^`]+)`\s*(?:[—–-]\s*(.*))?$/.exec(s.title);
      snippets.push({
        title: m ? m[1] : s.title,
        description: m?.[2] ?? '',
        body: trimRules(s.body),
      });
    }
  }

  const checklist = (check?.body ?? '')
    .split('\n')
    .map(l => /^\s*[-*]\s+\[[ xX]\]\s+(.+)$/.exec(l)?.[1])
    .filter((x): x is string => Boolean(x));

  return {
    title: titleMatch?.[1] ?? 'Studi Kasus',
    intro: trimRules(intro.replace(/^#\s+.+$/m, '')),
    scenario: trimRules(scenario?.body ?? ''),
    answerIntro: trimRules(answerIntro),
    snippets,
    checklist,
  };
}

/* ------------------------------------------------------------------ */
/* 04-english-interview.md                                             */
/* ------------------------------------------------------------------ */

export interface Flashcard {
  id: number;
  question: string;
  note: string; // mis. "(STAR)"
  answer: string; // markdown
}

export interface EnglishParse {
  title: string;
  intro: string;
  cards: Flashcard[];
  extras: MdSection[];
}

export function parseEnglish(markdown: string): EnglishParse {
  const titleMatch = /^#\s+(.+)$/m.exec(markdown);
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const cards: Flashcard[] = [];
  const introLines: string[] = [];
  let current: { id: number; question: string; note: string; lines: string[] } | null = null;
  let started = false;
  let stopAt = lines.length;

  // bagian "###" setelah kartu → extras
  for (let i = 0; i < lines.length; i++) {
    if (started && /^#{2,3}\s+/.test(lines[i])) {
      stopAt = i;
      break;
    }
    const m = /^\*\*(\d+)\.\s+(.+?)\*\*\s*(.*)$/.exec(lines[i]);
    if (m) {
      started = true;
      if (current) cards.push(finish(current));
      current = { id: Number(m[1]), question: m[2].trim(), note: m[3].trim(), lines: [] };
      continue;
    }
    if (current) current.lines.push(lines[i]);
    else if (!started) introLines.push(lines[i]);
  }
  if (current) cards.push(finish(current));

  const rest = lines.slice(stopAt).join('\n');
  const extras = splitByHeading(rest, 3).sections.map(s => ({ title: s.title, body: trimRules(s.body) }));

  return {
    title: titleMatch?.[1] ?? 'English Practice',
    intro: trimRules(introLines.join('\n').replace(/^#\s+.+$/m, '')),
    cards,
    extras,
  };

  function finish(c: { id: number; question: string; note: string; lines: string[] }): Flashcard {
    const answer = c.lines
      .filter(l => !/^\s*---+\s*$/.test(l))
      .map(l => l.replace(/^>\s?/, ''))
      .join('\n')
      .trim();
    return { id: c.id, question: c.question, note: c.note, answer };
  }
}

/** Memecah jawaban contoh menjadi poin-poin kunci (per kalimat / per butir list). */
export function keyPoints(answer: string): string[] {
  const listItems = answer
    .split('\n')
    .map(l => /^\s*[-*]\s+(.+)$/.exec(l)?.[1])
    .filter((x): x is string => Boolean(x));
  if (listItems.length) return listItems;
  const flat = answer.replace(/\s+/g, ' ').trim();
  // pisah di akhir kalimat; jaga pola STAR "*Situation:*" tetap satu poin
  return flat
    .split(/(?<=[.!?]\]?)\s+(?=[*A-Z[])/)
    .map(s => s.trim())
    .filter(Boolean);
}

/* ------------------------------------------------------------------ */
/* README.md                                                           */
/* ------------------------------------------------------------------ */

const MONTHS: Record<string, number> = {
  januari: 0, january: 0, februari: 1, february: 1, maret: 2, march: 2, april: 3, mei: 4, may: 4,
  juni: 5, june: 5, juli: 6, july: 6, agustus: 7, august: 7, september: 8, oktober: 9, october: 9,
  november: 10, desember: 11, december: 11,
};

const ZONES: Record<string, string> = { WIB: '+07:00', WITA: '+08:00', WIT: '+09:00' };

/** Mencari teks deadline seperti "27 November 2026, 22:44 WIB" → ISO string. */
export function parseDeadline(markdown: string): { iso: string; label: string } | null {
  const m = /(\d{1,2})\s+([A-Za-z]+)\s+(\d{4}),?\s*(?:pukul\s*)?(\d{1,2})[:.](\d{2})\s*(WIB|WITA|WIT)/i.exec(markdown);
  if (!m) return null;
  const month = MONTHS[m[2].toLowerCase()];
  if (month === undefined) return null;
  const pad = (n: number | string) => String(n).padStart(2, '0');
  const iso = `${m[3]}-${pad(month + 1)}-${pad(m[1])}T${pad(m[4])}:${m[5]}:00${ZONES[m[6].toUpperCase()]}`;
  return { iso, label: m[0] };
}

/* ------------------------------------------------------------------ */
/* coding/exercises/*.js                                               */
/* ------------------------------------------------------------------ */

export interface CodingDrill {
  file: string;
  number: string;
  title: string;
  description: string;
  starter: string;
  testFile: string;
}

export function parseDrill(file: string, source: string): CodingDrill {
  const comment = /\/\*\*([\s\S]*?)\*\//.exec(source)?.[1] ?? '';
  const lines = comment
    .split('\n')
    .map(l => l.replace(/^\s*\*\s?/, ''))
    .filter((l, i, arr) => !(l.trim() === '' && (i === 0 || i === arr.length - 1)));
  const head = /SOAL\s+(\d+)\s*[—–-]\s*(.+)/.exec(lines[0] ?? '');
  return {
    file,
    number: head?.[1] ?? file.slice(0, 2),
    title: head?.[2]?.trim() ?? file,
    description: lines.slice(1).join('\n').trim(),
    starter: source.trim(),
    testFile: `tests/${file.replace(/\.js$/, '.test.js')}`,
  };
}
