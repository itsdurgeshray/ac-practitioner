'use client';

import * as React from 'react';
import { Tabs as TabsPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';

/* .ds-tabs underline tabs and .ds-tabs.ds-pills filter tabs */
function Tabs(props: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" {...props} />;
}
function TabsList({
  className,
  pills,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & { pills?: boolean }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-pills={pills || undefined}
      className={cn(
        'group/tabs scroll-none flex overflow-x-auto',
        pills ? 'gap-1' : 'border-line gap-6 border-b',
        className,
      )}
      {...props}
    />
  );
}
function TabsTrigger({
  className,
  count,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger> & { count?: number }) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        'group/trig text-14 text-ink-3 hover:text-ink focus-visible:outline-g-600 data-[state=active]:text-ink relative inline-flex items-center gap-2 font-normal whitespace-nowrap transition-colors duration-200 outline-none focus-visible:outline-2 data-[state=active]:font-medium',
        'data-[state=active]:after:bg-g-700 h-10 data-[state=active]:after:absolute data-[state=active]:after:inset-x-0 data-[state=active]:after:-bottom-px data-[state=active]:after:h-0.5 data-[state=active]:after:rounded-[2px]',
        'group-data-[pills]/tabs:data-[state=active]:bg-g-900 group-data-[pills]/tabs:h-8 group-data-[pills]/tabs:rounded-full group-data-[pills]/tabs:px-3 group-data-[pills]/tabs:data-[state=active]:text-white group-data-[pills]/tabs:data-[state=active]:after:hidden',
        className,
      )}
      {...props}
    >
      {children}
      {count !== undefined && (
        <span className="bg-n-50 text-12 text-ink-2 group-data-[state=active]/trig:bg-g-50 group-data-[state=active]/trig:text-g-700 inline-grid h-5 min-w-5 place-items-center rounded-full px-1.5 font-medium group-data-[pills]/tabs:group-data-[state=active]/trig:bg-white/16 group-data-[pills]/tabs:group-data-[state=active]/trig:text-white">
          {count}
        </span>
      )}
    </TabsPrimitive.Trigger>
  );
}
function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn('outline-none', className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
