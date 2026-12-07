'use client';

import * as React from 'react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';

/* .ds-check input: 18px, 4px radius, n-300 border, green when checked, a drawn tick */
function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'rounded-4 border-n-300 bg-surface hover:border-g-600 focus-visible:outline-g-600 disabled:border-line disabled:bg-n-50 aria-invalid:border-danger data-[state=checked]:border-g-700 data-[state=checked]:bg-g-700 data-[state=indeterminate]:border-g-700 data-[state=indeterminate]:bg-g-700 mt-0.5 grid size-[18px] shrink-0 place-items-center border transition-colors duration-[120ms] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="grid place-items-center">
        {props.checked === 'indeterminate' ? (
          <span className="h-0.5 w-2 rounded-[2px] bg-white" />
        ) : (
          <span className="h-1.5 w-2.5 -translate-y-0.5 -rotate-45 border-2 border-t-0 border-r-0 border-white" />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

/** Checkbox with its label, as .ds-check: 10px gap, 14/22, optional hint line */
function CheckField({
  label,
  hint,
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & {
  label: React.ReactNode;
  hint?: React.ReactNode;
}) {
  const id = React.useId();
  return (
    <label
      htmlFor={props.id ?? id}
      className={cn(
        'text-14 has-disabled:text-ink-3 inline-flex cursor-pointer items-start gap-2.5 has-disabled:cursor-not-allowed',
        className,
      )}
    >
      <Checkbox id={props.id ?? id} {...props} />
      <span>
        {label}
        {hint && <small className="text-12 text-ink-3 block">{hint}</small>}
      </span>
    </label>
  );
}

export { Checkbox, CheckField };
