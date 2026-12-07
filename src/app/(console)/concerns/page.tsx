import type { Metadata } from 'next';
import { Concerns } from '@/components/pages/lists';

export const metadata: Metadata = { title: 'Medical concerns' };

export default function Page() {
  return <Concerns />;
}
