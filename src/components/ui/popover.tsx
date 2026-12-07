'use client';

import * as React from 'react';
import { Popover as P } from 'radix-ui';
import { cn } from '@/lib/utils';

/* .ds-popover: 320 wide, 16px padding, 12px radius */
const Popover = P.Root;
const PopoverTrigger = P.Trigger;
function PopoverContent({
  className,
  align = 'end',
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof P.Content>) {
  return (
    <P.Portal>
      <P.Content
        align={align}
        sideOffset={sideOffset}
        className={cn(
          'rounded-12 border-line bg-surface shadow-e3 z-90 w-[280px] animate-[ds-in_200ms_var(--ease)] border p-4 outline-none',
          className,
        )}
        {...props}
      />
    </P.Portal>
  );
}

export { Popover, PopoverTrigger, PopoverContent };
