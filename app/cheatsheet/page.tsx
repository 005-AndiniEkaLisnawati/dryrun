import type { Metadata } from 'next';
import { loadCheatSheet, loadReadme } from '@/lib/content';
import { splitByHeading } from '@/lib/parse-content';
import { TOPICS } from '@/lib/topics';
import { CheatSheetView, type TopicCardData } from '@/components/CheatSheetView';
import { Markdown } from '@/components/ui/Markdown';

export const metadata: Metadata = { title: 'Visual Cheat Sheet' };

export default function CheatSheetPage() {
  const cs = loadCheatSheet();
  const readme = loadReadme();
  const tips = readme ? splitByHeading(readme.markdown, 2).sections.find(s => /tips/i.test(s.title)) : undefined;

  if (!cs.parsed) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Cheat Sheet</h1>
        <p className="text-sm text-zinc-500">
          Folder <code className="font-mono">content/assessment-prep-agit/</code> tidak ditemukan, jadi yang ditampilkan adalah contoh bawaan.
        </p>
        <div className="panel p-5">
          <Markdown>{cs.markdown}</Markdown>
        </div>
      </div>
    );
  }

  const usedDeep = new Set<string>();
  const cards: TopicCardData[] = TOPICS.map(t => {
    const groups = cs.parsed!.groups.filter(g => t.groupMatch.test(g.name));
    const deep = t.deepMatch
      ? cs.parsed!.deep.filter(d => {
          if (usedDeep.has(d.title) || !t.deepMatch!.test(d.title)) return false;
          usedDeep.add(d.title);
          return true;
        })
      : [];
    return { id: t.id, title: t.title, hooks: t.hooks, traps: t.traps, groups, deep };
  });
  const extras = cs.parsed.deep.filter(d => !usedDeep.has(d.title));

  return <CheatSheetView intro={cs.parsed.intro} tips={tips?.body ?? null} cards={cards} extras={extras} />;
}
