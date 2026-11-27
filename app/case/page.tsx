import type { Metadata } from 'next';
import { loadCaseStudy } from '@/lib/content';
import { CaseStudyView } from '@/components/CaseStudyView';
import { MissingContent } from '@/components/ui/MissingContent';

export const metadata: Metadata = { title: 'Studi Kasus' };

export default function CasePage() {
  const data = loadCaseStudy();
  if (!data) return <MissingContent file="03-studi-kasus-nextjs.md" />;
  return <CaseStudyView data={data} />;
}
