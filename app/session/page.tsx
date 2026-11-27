import type { Metadata } from 'next';
import { SessionManager } from '@/components/SessionManager';
import { readExample } from '@/lib/content';

export const metadata: Metadata = { title: 'Sesi Baru' };

export default async function SessionPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return <SessionManager selectedId={id ?? null} exampleMarkdown={readExample()} />;
}
