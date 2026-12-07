import type { Metadata } from 'next';
import { Today } from '@/components/pages/lists';

export const metadata: Metadata = { title: 'Today' };

export default function Page() {
  return <Today />;
}
