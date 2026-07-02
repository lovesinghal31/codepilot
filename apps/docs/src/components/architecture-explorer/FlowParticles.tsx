'use client';

import { cn } from '@/lib/cn';

interface FlowParticlesProps {
  height: number;
  color: string;
  active: boolean;
  reduced: boolean;
}

export function FlowParticles({
  height,
  color,
  active,
  reduced,
}: FlowParticlesProps) {
  if (reduced) return null;

  return (
    <svg
      width="2"
      height={height}
      viewBox={`0 0 2 ${height}`}
      className="absolute left-1/2 top-0 -translate-x-1/2 pointer-events-none"
      aria-hidden="true"
    >
      {[0, 0.33, 0.66].map((delay, i) => (
        <circle
          key={i}
          cx="1"
          cy="0"
          r="1"
          fill={color}
          className={cn(
            'arch-particle',
            active ? 'arch-particle--active' : 'arch-particle--idle',
          )}
          style={
            {
              '--particle-delay': `${delay * 2}s`,
              '--particle-height': `${height}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </svg>
  );
}
