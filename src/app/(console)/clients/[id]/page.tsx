import type { Metadata } from 'next';
import { ClientWorkspace } from '@/components/pages/client';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: decodeURIComponent(id) };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <ClientWorkspace id={decodeURIComponent(id)} />;
}
