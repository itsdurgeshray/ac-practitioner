'use client';

import * as React from 'react';
import { Tooltip as T } from 'radix-ui';

/* .ds-tip: n-900, 6/10 padding, 8px radius, 12/20 white */
function Tooltip({
  label,
  children,
  side = 'top',
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
}) {
  return (
    <T.Provider delayDuration={150}>
      <T.Root>
        <T.Trigger asChild>{children}</T.Trigger>
        <T.Portal>
          <T.Content
            side={side}
            sideOffset={8}
            className="rounded-8 bg-n-900 text-12 z-90 animate-[ds-fade_120ms] px-2.5 py-1.5 text-white"
          >
            {label}
            <T.Arrow className="fill-n-900" width={8} height={4} />
          </T.Content>
        </T.Portal>
      </T.Root>
    </T.Provider>
  );
}

export { Tooltip };
