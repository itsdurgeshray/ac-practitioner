import * as React from 'react';
import { cn } from '@/lib/utils';
import { fieldControl } from '@/components/ui/input';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldControl({ size: 'md' }), 'h-auto min-h-24 resize-y px-3 py-2', className)}
      {...props}
    />
  );
}

export { Textarea };
