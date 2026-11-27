import type { Question } from './parse-quiz';

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Ambil `n` soal acak yang mewakili SEMUA topik:
 * minimal 1 per topik, sisanya proporsional terhadap jumlah soal per topik (largest remainder).
 */
export function stratifiedSample(questions: Question[], n: number): number[] {
  if (questions.length <= n) return shuffle(questions.map(q => q.id));
  const groups = new Map<string, Question[]>();
  for (const q of questions) groups.set(q.topicKey, [...(groups.get(q.topicKey) ?? []), q]);
  const keys = [...groups.keys()];

  const alloc = new Map<string, number>();
  if (keys.length >= n) {
    // lebih banyak topik daripada slot → 1 soal dari n topik acak
    for (const k of shuffle(keys).slice(0, n)) alloc.set(k, 1);
  } else {
    for (const k of keys) alloc.set(k, 1);
    const remaining = n - keys.length;
    const pool = questions.length - keys.length;
    const shares = keys.map(k => {
      const exact = pool === 0 ? 0 : ((groups.get(k)!.length - 1) / pool) * remaining;
      return { k, floor: Math.floor(exact), frac: exact - Math.floor(exact) };
    });
    let used = 0;
    for (const s of shares) {
      alloc.set(s.k, alloc.get(s.k)! + s.floor);
      used += s.floor;
    }
    for (const s of [...shares].sort((a, b) => b.frac - a.frac)) {
      if (used >= remaining) break;
      if (alloc.get(s.k)! < groups.get(s.k)!.length) {
        alloc.set(s.k, alloc.get(s.k)! + 1);
        used++;
      }
    }
  }
  const picked: number[] = [];
  for (const [k, count] of alloc) picked.push(...shuffle(groups.get(k)!).slice(0, count).map(q => q.id));
  return shuffle(picked);
}

export interface TopicScore {
  key: string;
  label: string;
  correct: number;
  total: number;
}

export function scoreByTopic(questions: Question[], order: number[], answers: Record<number, string>, label: (q: Question) => string): TopicScore[] {
  const map = new Map<string, TopicScore>();
  for (const id of order) {
    const q = questions.find(x => x.id === id);
    if (!q) continue;
    const s = map.get(q.topicKey) ?? { key: q.topicKey, label: label(q), correct: 0, total: 0 };
    s.total++;
    if (answers[id] && answers[id] === q.answer) s.correct++;
    map.set(q.topicKey, s);
  }
  return [...map.values()];
}
