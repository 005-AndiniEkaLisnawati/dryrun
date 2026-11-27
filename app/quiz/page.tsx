import type { Metadata } from 'next';
import { Suspense } from 'react';
import { loadCheatSheet, loadQuiz } from '@/lib/content';
import { splitByHeading } from '@/lib/parse-content';
import { QuizApp } from '@/components/quiz/QuizApp';

export const metadata: Metadata = { title: 'Kuis' };

export default async function QuizPage({ searchParams }: { searchParams: Promise<{ session?: string; topic?: string }> }) {
  const { session, topic } = await searchParams;
  const quiz = loadQuiz();
  const cs = loadCheatSheet();
  const cheatSection = cs.parsed ? splitByHeading(cs.markdown, 2).sections.find(s => /cheat\s*sheet/i.test(s.title))?.body ?? '' : cs.markdown;

  return (
    <Suspense>
      <QuizApp
        local={{ id: quiz.id, title: quiz.title, questions: quiz.result.questions, warnings: quiz.result.warnings, source: quiz.source }}
        localCheatSheet={cheatSection}
        sessionId={session ?? null}
        initialTopic={topic ?? null}
      />
    </Suspense>
  );
}
