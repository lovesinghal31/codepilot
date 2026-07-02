'use client';

import { cn } from '@/lib/cn';
import { FlowParticles } from './FlowParticles';
import type { ConnectionState } from './types';

interface ConnectionLineProps {
  state: ConnectionState;
  color: string;
  nextColor: string;
  reduced: boolean;
}

const LINE_HEIGHT = 40;

export function ConnectionLine({
  state,
  color,
  nextColor,
  reduced,
}: ConnectionLineProps) {
  const gradientId = `conn-${color.replace(/[^a-z0-9]/gi, '')}`;

  return (
    <div
      className={cn(
        'relative flex items-center justify-center',
        'transition-opacity duration-500',
        state.highlight === 'dim' && 'opacity-30',
      )}
      style={{ height: LINE_HEIGHT }}
      aria-hidden="true"
    >
      <svg
        width="2"
        height={LINE_HEIGHT}
        viewBox={`0 0 2 ${LINE_HEIGHT}`}
        className="absolute left-1/2 -translate-x-1/2"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.6} />
            <stop offset="100%" stopColor={nextColor} stopOpacity={0.6} />
          </linearGradient>
        </defs>
        <line
          x1="1"
          y1="0"
          x2="1"
          y2={LINE_HEIGHT}
          stroke={`url(#${gradientId})`}
          strokeWidth="1.5"
          className={cn(
            'transition-all duration-500',
            state.highlight === 'active' && 'stroke-[2]',
          )}
        />
      </svg>

      <FlowParticles
        height={LINE_HEIGHT}
        color={state.highlight === 'active' ? color : 'var(--color-fd-muted-foreground)'}
        active={state.animating}
        reduced={reduced}
      />
    </div>
  );
}
