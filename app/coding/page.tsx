import type { Metadata } from 'next';
import { loadDrills } from '@/lib/content';
import { CodingDrills } from '@/components/CodingDrills';
import { MissingContent } from '@/components/ui/MissingContent';

export const metadata: Metadata = { title: 'Coding Drills' };

export default function CodingPage() {
  const drills = loadDrills();
  if (drills.length === 0) return <MissingContent file="coding/exercises/" />;
  return <CodingDrills drills={drills} />;
}
