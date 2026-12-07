import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/* .ds-badge: 24px high, 6px radius, 12/20 medium, a 6px dot */
const badgeVariants = cva(
  'inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-6 px-2 text-12 font-medium',
  {
    variants: {
      tone: {
        neutral: 'bg-n-50 text-ink-2',
        success: 'bg-success-bg text-success',
        info: 'bg-info-bg text-info',
        warning: 'bg-warning-bg text-warning',
        danger: 'bg-danger-bg text-danger',
        solid: 'bg-g-700 text-white',
        outline: 'border border-line bg-surface text-ink-2',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
);

function Badge({
  className,
  tone,
  dot,
  children,
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { dot?: boolean }) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ tone }), className)} {...props}>
      {dot && <i className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
