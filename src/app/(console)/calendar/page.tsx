import type { Metadata } from 'next';
import { Calendar } from '@/components/pages/lists';

export const metadata: Metadata = { title: 'Calendar' };

export default function Page() {
  return <Calendar />;
}
