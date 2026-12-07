'use client';

import * as React from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

/* .ds-modal: 480 wide, 16px radius, scrim at 48%, head 24px, body 20/24, footer on n-25 */
const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

function DialogContent({
  className,
  children,
  width = 480,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { width?: number }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-80 animate-[ds-fade_200ms] bg-[rgba(2,10,29,0.48)]" />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          'rounded-16 bg-surface text-ink shadow-e4 fixed top-1/2 left-1/2 z-80 flex max-h-[calc(100svh-48px)] -translate-x-1/2 -translate-y-1/2 animate-[ds-fade_200ms] flex-col overflow-hidden outline-none',
          className,
        )}
        style={{ width: `min(${width}px, calc(100% - 48px))` }}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

function DialogHeader({
  icon,
  tone,
  title,
  description,
  className,
}: {
  icon?: React.ReactNode;
  tone?: 'danger' | 'warning' | 'info';
  title: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start gap-4 px-6 pt-6', className)}>
      {icon && (
        <span
          className={cn(
            'rounded-10 grid size-10 flex-none place-items-center text-[20px] [&_svg]:size-5',
            tone === 'danger'
              ? 'bg-danger-bg text-danger'
              : tone === 'warning'
                ? 'bg-warning-bg text-warning'
                : 'bg-b-25 text-b-700',
          )}
        >
          {icon}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <DialogPrimitive.Title className="text-16 font-medium">{title}</DialogPrimitive.Title>
        {description ? (
          <DialogPrimitive.Description className="text-14 text-ink-2 mt-1">
            {description}
          </DialogPrimitive.Description>
        ) : (
          <DialogPrimitive.Description className="sr-only">
            {typeof title === 'string' ? title : 'Dialog'}
          </DialogPrimitive.Description>
        )}
      </div>
      <DialogPrimitive.Close
        className="rounded-8 text-ink-2 hover:bg-n-50 hover:text-ink -mt-1 -mr-2 grid size-8 place-items-center transition-colors"
        aria-label="Close"
      >
        <X className="size-3.5" strokeWidth={2} />
      </DialogPrimitive.Close>
    </div>
  );
}
function DialogBody({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('flex flex-col gap-4 overflow-y-auto px-6 pt-5 pb-6', className)}
      {...props}
    />
  );
}
function DialogFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('border-line-2 bg-n-25 flex justify-end gap-2 border-t px-6 py-4', className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
};
