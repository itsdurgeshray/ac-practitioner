import * as React from 'react';
import { cn } from '@/lib/utils';

/* Admin tables: 44px header on n-25, 60px rows, hairline dividers, 24px outer padding */
function Table({ className, ...props }: React.ComponentProps<'table'>) {
  return (
    <div data-slot="table-container" className="scroll-thin overflow-x-auto">
      <table
        data-slot="table"
        className={cn('text-14 w-full border-collapse', className)}
        {...props}
      />
    </div>
  );
}
function TableHeader(props: React.ComponentProps<'thead'>) {
  return <thead data-slot="table-header" {...props} />;
}
function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child_td]:border-0', className)}
      {...props}
    />
  );
}
function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        'hover:bg-n-25 data-[state=selected]:bg-g-50 transition-colors duration-[120ms]',
        className,
      )}
      {...props}
    />
  );
}
function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'border-line-2 bg-n-25 text-12 text-ink-3 h-11 border-b px-5 text-left font-medium whitespace-nowrap first:pl-6 last:pr-6',
        className,
      )}
      {...props}
    />
  );
}
function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        'border-hair h-15 border-b px-5 py-2.5 align-middle whitespace-nowrap first:pl-6 last:pr-6',
        className,
      )}
      {...props}
    />
  );
}

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell };
