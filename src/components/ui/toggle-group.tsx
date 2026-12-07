'use client';

import * as React from 'react';
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';

/* .ds-seg segmented control: 2px padding on n-50, 32px items, the chosen one lifts to white */
function ToggleGroup({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      className={cn('rounded-10 border-line-2 bg-n-50 inline-flex gap-0.5 border p-0.5', className)}
      {...props}
    />
  );
}
function ToggleGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        'rounded-8 text-14 text-ink-2 hover:text-ink focus-visible:outline-g-600 data-[state=on]:bg-surface data-[state=on]:text-ink data-[state=on]:shadow-e1 h-8 px-3 font-medium transition-[background-color,color] duration-200 outline-none focus-visible:outline-2 disabled:opacity-40',
        className,
      )}
      {...props}
    />
  );
}

/** Single-choice segmented control */
function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: readonly (T | { value: T; label: string })[];
  label: string;
}) {
  return (
    <ToggleGroup
      type="single"
      aria-label={label}
      value={value}
      onValueChange={(v) => v && onChange(v as T)}
    >
      {options.map((o) => {
        const opt = typeof o === 'string' ? { value: o, label: o } : o;
        return (
          <ToggleGroupItem key={opt.value} value={opt.value}>
            {opt.label}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}

export { ToggleGroup, ToggleGroupItem, Segmented };
