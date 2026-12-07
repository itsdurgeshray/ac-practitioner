import * as React from 'react';
import { cn } from '@/lib/utils';

function Breadcrumb({ className, ...props }: React.ComponentProps<'nav'>) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('text-14 text-ink-3 flex min-w-0 flex-wrap items-center gap-1.5', className)}
      {...props}
    />
  );
}

export { Breadcrumb };
