import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

/* shadcn Button with the design system's .ds-btn values: 40px default, 10px radius, 14/22 medium */
const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-10 border border-transparent text-14 font-medium outline-none transition-[background-color,border-color,box-shadow,color,transform] duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)] disabled:pointer-events-none disabled:opacity-40 disabled:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary:
          'border-2 border-[var(--cta-border)] text-white shadow-e1 [background:var(--cta)] hover:shadow-[0_10px_24px_-10px_rgba(14,122,82,0.7)]',
        secondary: 'border-line bg-surface text-ink shadow-e1 hover:border-g-100 hover:bg-g-50',
        tertiary: 'bg-g-50 text-g-700 hover:bg-g-100',
        ghost: 'text-ink-2 hover:bg-n-50 hover:text-ink',
        danger: 'bg-danger text-white hover:bg-[#a82222]',
        dangerSoft: 'bg-danger-bg text-danger',
        link: 'h-auto border-0 p-0 text-g-700 underline decoration-[rgba(14,122,82,0.35)] decoration-1 underline-offset-4 hover:decoration-current',
      },
      size: {
        sm: "h-8 gap-1.5 rounded-8 px-3 text-12 [&_svg:not([class*='size-'])]:size-3.5",
        /* Module screen actions: 36px with 14px text */
        tool: 'h-9 gap-1.5 rounded-8 px-3.5 text-14',
        md: 'h-10 px-4',
        lg: 'h-12 px-5 text-16',
        xl: 'h-[52px] px-6 text-16',
        'icon-sm': "size-8 gap-1.5 rounded-8 p-0 text-12 [&_svg:not([class*='size-'])]:size-3.5",
        icon: 'size-10 p-0',
        'icon-lg': 'size-12 p-0',
      },
      block: { true: 'w-full' },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
);

function Button({
  className,
  variant,
  size,
  block,
  asChild = false,
  type = 'button',
  ...props
}: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button';
  return (
    <Comp
      data-slot="button"
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size, block, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
