'use client';

import * as React from 'react';
import { DropdownMenu as M } from 'radix-ui';
import { cn } from '@/lib/utils';

/* .ds-menu: 220 min, 6px padding, 12px radius, 36px items, danger items last */
const DropdownMenu = M.Root;
const DropdownMenuTrigger = M.Trigger;

function DropdownMenuContent({
  className,
  sideOffset = 6,
  align = 'end',
  ...props
}: React.ComponentProps<typeof M.Content>) {
  return (
    <M.Portal>
      <M.Content
        sideOffset={sideOffset}
        align={align}
        className={cn(
          'rounded-12 border-line bg-surface shadow-e3 z-90 min-w-[220px] animate-[ds-in_200ms_var(--ease)] border p-1.5',
          className,
        )}
        {...props}
      />
    </M.Portal>
  );
}
function DropdownMenuItem({
  className,
  danger,
  ...props
}: React.ComponentProps<typeof M.Item> & { danger?: boolean }) {
  return (
    <M.Item
      className={cn(
        'rounded-8 text-14 text-ink data-[highlighted]:bg-n-50 [&_svg]:text-ink-3 flex h-9 w-full cursor-pointer items-center gap-2.5 px-2.5 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4',
        danger && 'text-danger [&_svg]:text-danger',
        className,
      )}
      {...props}
    />
  );
}
function DropdownMenuLabel({ className, ...props }: React.ComponentProps<typeof M.Label>) {
  return (
    <M.Label className={cn('text-12 text-ink-3 px-2.5 pt-1.5 pb-0.5', className)} {...props} />
  );
}
function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof M.Separator>) {
  return <M.Separator className={cn('bg-line-2 -mx-1.5 my-1.5 h-px', className)} {...props} />;
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
};
