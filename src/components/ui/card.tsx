import * as React from 'react';
import { cn } from '@/lib/utils';

/* .ds-card: white, hairline border, 16px radius, the lightest shadow */
function Card({ className, ...props }: React.ComponentProps<'section'>) {
  return (
    <section
      data-slot="card"
      className={cn('rounded-16 border-line-2 bg-surface shadow-e1 border', className)}
      {...props}
    />
  );
}
function CardHeader({ className, children, ...props }: React.ComponentProps<'div'>) {
  /* Like the admin card head: the title with its description stacked on the left, actions on the right */
  const items = React.Children.toArray(children);
  const isText = (c: React.ReactNode) =>
    React.isValidElement(c) && (c.type === CardTitle || c.type === CardDescription);
  const text = items.filter(isText);
  const rest = items.filter((c) => !isText(c));
  return (
    <div
      data-slot="card-header"
      className={cn(
        'border-line-2 flex items-center justify-between gap-4 border-b px-6 py-4',
        className,
      )}
      {...props}
    >
      {text.length > 0 && <div className="min-w-0">{text}</div>}
      {rest}
    </div>
  );
}
function CardTitle({ className, children, ...props }: React.ComponentProps<'h2'>) {
  return (
    <h2
      data-slot="card-title"
      className={cn('text-16 leading-5 font-medium', className)}
      {...props}
    >
      {children}
    </h2>
  );
}
function CardDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="card-description"
      className={cn('text-12 text-ink-3 leading-[18px]', className)}
      {...props}
    />
  );
}
function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('p-6', className)} {...props} />;
}
function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        'border-line-2 flex items-center justify-end gap-2 border-t px-6 py-4',
        className,
      )}
      {...props}
    />
  );
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
