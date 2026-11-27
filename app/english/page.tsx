import type { Metadata } from 'next';
import { loadEnglish } from '@/lib/content';
import { Flashcards } from '@/components/Flashcards';
import { MissingContent } from '@/components/ui/MissingContent';

export const metadata: Metadata = { title: 'English Interview' };

export default function EnglishPage() {
  const data = loadEnglish();
  if (!data) return <MissingContent file="04-english-interview.md" />;
  return <Flashcards data={data} />;
}
