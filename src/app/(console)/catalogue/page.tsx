import type { Metadata } from 'next';
import { Catalogue } from '@/components/pages/lists';

export const metadata: Metadata = { title: 'Tests and items' };

export default function Page() {
  return <Catalogue />;
}
