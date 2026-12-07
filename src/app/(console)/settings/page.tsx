import type { Metadata } from 'next';
import { Settings } from '@/components/pages/lists';

export const metadata: Metadata = { title: 'Workflow settings' };

export default function Page() {
  return <Settings />;
}
