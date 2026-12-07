'use client';

import * as React from 'react';
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn('flex flex-col gap-2', className)}
      {...props}
    />
  );
}

/* .ds-check radio: 18px circle, checked is a 6px green ring on white */
function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        'border-n-300 bg-surface hover:border-g-600 focus-visible:outline-g-600 disabled:bg-n-50 data-[state=checked]:border-g-700 mt-0.5 size-[18px] shrink-0 rounded-full border transition-colors duration-[120ms] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed data-[state=checked]:border-[6px]',
        className,
      )}
      {...props}
    />
  );
}

/** .ds-check-card: a bordered option with a title and a hint, green when chosen */
function RadioCard({
  value,
  title,
  hint,
  disabled,
}: {
  value: string;
  title: React.ReactNode;
  hint?: React.ReactNode;
  disabled?: boolean;
}) {
  const id = React.useId();
  return (
    <label
      htmlFor={id}
      className="rounded-12 border-line bg-surface hover:border-n-300 has-[[data-state=checked]]:border-g-600 has-[[data-state=checked]]:bg-g-50 flex cursor-pointer gap-3 border p-4 transition-[border-color,background-color] duration-200 has-disabled:cursor-not-allowed has-disabled:opacity-50 has-[[data-state=checked]]:shadow-[inset_0_0_0_1px_var(--g-600)]"
    >
      <RadioGroupItem id={id} value={value} disabled={disabled} />
      <span>
        <b className="text-14 font-medium">{title}</b>
        {hint && <span className="text-12 text-ink-3 block">{hint}</span>}
      </span>
    </label>
  );
}

export { RadioGroup, RadioGroupItem, RadioCard };
