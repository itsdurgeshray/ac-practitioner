import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/* .ds-avatar: initials on g-50, purple for clinicians, a 2px white ring */
const avatarVariants = cva(
  'grid flex-none place-items-center overflow-hidden rounded-full border-2 border-surface font-medium',
  {
    variants: {
      size: {
        xs: 'size-6 border text-[10px] leading-3',
        sm: 'size-8 text-12',
        md: 'size-10 text-14',
        lg: 'size-12 text-16',
      },
      tone: { green: 'bg-g-50 text-g-700', purple: 'bg-b-25 text-b-700' },
    },
    defaultVariants: { size: 'sm', tone: 'green' },
  },
);

const initials = (name: string) =>
  name
    .replace(/^Dr\.?\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');

function Avatar({
  name,
  className,
  size,
  tone,
}: { name: string; className?: string } & VariantProps<typeof avatarVariants>) {
  return (
    <span aria-hidden="true" className={cn(avatarVariants({ size, tone }), className)}>
      {initials(name)}
    </span>
  );
}

export { Avatar, initials };
