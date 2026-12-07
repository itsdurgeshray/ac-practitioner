import type { Metadata } from 'next';
import { Clients } from '@/components/pages/lists';

export const metadata: Metadata = { title: 'Clients' };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string }>;
}) {
  const { stage } = await searchParams;
  return <Clients stage={stage} />;
}
