import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/* .ds-input: 40px, 10px radius, line-strong border, green focus ring, red when invalid */
export const fieldControl = cva(
  'w-full min-w-0 rounded-10 border border-line-strong bg-surface text-14 text-ink outline-0 transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 hover:border-n-300 focus:border-g-600 focus:shadow-[0_0_0_4px_rgba(22,157,105,0.14)] aria-invalid:border-danger aria-invalid:shadow-[0_0_0_4px_rgba(196,43,43,0.1)] disabled:cursor-not-allowed disabled:border-line disabled:bg-n-50 disabled:text-ink-3 read-only:border-line-2 read-only:bg-page read-only:shadow-none',
  {
    variants: {
      size: {
        sm: 'h-8 rounded-8 px-3 text-12',
        md: 'h-10 px-3',
        lg: 'h-12 px-4 text-16',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

function Input({
  className,
  size,
  ...props
}: Omit<React.ComponentProps<'input'>, 'size'> & VariantProps<typeof fieldControl>) {
  return <input data-slot="input" className={cn(fieldControl({ size }), className)} {...props} />;
}

export { Input };
