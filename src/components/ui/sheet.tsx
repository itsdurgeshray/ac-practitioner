'use client';

import * as React from 'react';
import { Dialog as SheetPrimitive } from 'radix-ui';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

/* .ds-drawer: slides in from the right, 440 wide by default */
const Sheet = SheetPrimitive.Root;

function SheetContent({
  className,
  children,
  width = 440,
  title,
  sub,
  footer,
}: {
  className?: string;
  children: React.ReactNode;
  width?: number;
  title: React.ReactNode;
  sub?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="fixed inset-0 z-80 animate-[ds-fade_200ms] bg-[rgba(2,10,29,0.48)]" />
      <SheetPrimitive.Content
        className={cn(
          'bg-surface shadow-e4 fixed inset-y-0 right-0 z-80 flex h-full animate-[ds-slide_320ms_var(--ease)] flex-col outline-none',
          className,
        )}
        style={{ width: `min(${width}px, 100%)` }}
      >
        <div className="border-line-2 flex items-start gap-4 border-b px-6 pt-6 pb-5">
          <div className="min-w-0 flex-1">
            <SheetPrimitive.Title className="text-16 font-medium">{title}</SheetPrimitive.Title>
            <SheetPrimitive.Description className={sub ? 'text-12 text-ink-3' : 'sr-only'}>
              {sub ?? 'Panel'}
            </SheetPrimitive.Description>
          </div>
          <SheetPrimitive.Close
            className="rounded-8 text-ink-2 hover:bg-n-50 hover:text-ink grid size-8 place-items-center transition-colors"
            aria-label="Close"
          >
            <X className="size-3.5" strokeWidth={2} />
          </SheetPrimitive.Close>
        </div>
        <div className="flex flex-1 flex-col gap-4 overflow-auto p-6">{children}</div>
        {footer && (
          <div className="border-line-2 bg-n-25 flex justify-end gap-2 border-t px-6 py-4">
            {footer}
          </div>
        )}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}

export { Sheet, SheetContent };
