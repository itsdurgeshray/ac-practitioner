import { cn } from '@/lib/utils';

function Separator({ className }: { className?: string }) {
  return <hr className={cn('border-line-2 border-0 border-t', className)} />;
}

export { Separator };
