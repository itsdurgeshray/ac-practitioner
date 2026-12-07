import { Suspense } from 'react';
import { Shell } from '@/components/app/shell';

export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell>
      <Suspense>{children}</Suspense>
    </Shell>
  );
}
