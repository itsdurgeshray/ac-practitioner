import * as React from 'react';
import { cn } from '@/lib/utils';
import { fieldControl } from '@/components/ui/input';

/* .ds-select: the input look, a Phosphor caret at 12px from the right, 36px right padding */
const CARET =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 256 256'%3E%3Cpath fill='%237d8494' d='M212.24,100.24l-80,80a6,6,0,0,1-8.48,0l-80-80a6,6,0,0,1,8.48-8.48L128,167.51l75.76-75.75a6,6,0,0,1,8.48,8.48Z'/%3E%3C/svg%3E\")";

function NativeSelect({
  className,
  size = 'md',
  style,
  ...props
}: Omit<React.ComponentProps<'select'>, 'size'> & { size?: 'sm' | 'md' | 'lg' }) {
  return (
    <select
      data-slot="native-select"
      className={cn(fieldControl({ size }), 'cursor-pointer appearance-none pr-9', className)}
      style={{
        background: `var(--surface) ${CARET} no-repeat right 12px center / 16px 16px`,
        ...style,
      }}
      {...props}
    />
  );
}

function NativeSelectOption(props: React.ComponentProps<'option'>) {
  return <option data-slot="native-select-option" {...props} />;
}

export { NativeSelect, NativeSelectOption };
