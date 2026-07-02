'use client';

import { cn } from '@/lib/cn';

interface TechnologyBadgeProps {
  name: string;
  className?: string;
}

export function TechnologyBadge({ name, className }: TechnologyBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-[11px] font-medium',
        'rounded-full border border-fd-border bg-fd-muted/60',
        'text-fd-muted-foreground',
        'transition-colors duration-200',
        className,
      )}
    >
      {name}
    </span>
  );
}
