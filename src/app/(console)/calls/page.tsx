import type { Metadata } from 'next';
import { Calls } from '@/components/pages/lists';

export const metadata: Metadata = { title: 'Review calls' };

export default function Page() {
  return <Calls />;
}
