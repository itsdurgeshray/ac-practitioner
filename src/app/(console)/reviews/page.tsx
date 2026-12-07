import type { Metadata } from 'next';
import { Reviews } from '@/components/pages/lists';

export const metadata: Metadata = { title: 'Medical reviews' };

export default function Page() {
  return <Reviews />;
}
