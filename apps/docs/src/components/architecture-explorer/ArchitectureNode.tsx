'use client';

import { memo } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { TechnologyBadge } from './TechnologyBadge';
import type { ArchitectureStep, NodeHighlightState } from './types';

interface ArchitectureNodeProps {
  step: ArchitectureStep;
  index: number;
  highlightState: NodeHighlightState;
  isExpanded: boolean;
  pipelineLit: boolean;
  reduced: boolean;
  onSelect: (id: string) => void;
}

export const ArchitectureNode = memo(function ArchitectureNode({
  step,
  index,
  highlightState,
  isExpanded,
  pipelineLit,
  reduced,
  onSelect,
}: ArchitectureNodeProps) {
  const Icon = step.icon;

  const isActive = highlightState === 'active';
  const isPath = highlightState === 'path';
  const isInactive = highlightState === 'inactive';

  return (
    <motion.button
      id={`arch-node-${step.id}`}
      initial={reduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.06,
        type: 'spring',
        stiffness: 300,
        damping: 30,
      }}
      onClick={() => onSelect(step.id)}
      aria-expanded={isExpanded}
      aria-label={`${step.title} — ${step.description}`}
      className={cn(
        'group relative w-full max-w-[280px] text-left',
        'rounded-xl border bg-fd-card p-4',
        'transition-all duration-300 ease-out',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cp-accent)]',
        'cursor-pointer select-none',
        // Default border
        !isActive && !isExpanded && 'border-fd-border',
        // Active / expanded border
        (isActive || isExpanded) && 'border-transparent',
        // Inactive dim
        isInactive && 'opacity-40',
        // Path highlight
        isPath && 'opacity-80',
      )}
      style={{
        boxShadow:
          isActive || isExpanded
            ? `0 0 24px ${step.color}22, 0 4px 16px ${step.color}11`
            : pipelineLit
              ? `0 0 20px ${step.color}18`
              : undefined,
        borderColor:
          isActive || isExpanded ? `${step.color}66` : undefined,
      }}
      whileHover={
        reduced
          ? undefined
          : {
              y: -2,
              boxShadow: `0 0 28px ${step.color}28, 0 8px 24px ${step.color}14`,
            }
      }
    >
      {/* Lit pulse overlay during pipeline animation */}
      {pipelineLit && !reduced && (
        <motion.div
          className="absolute inset-0 rounded-xl pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.12, 0] }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ backgroundColor: step.color }}
        />
      )}

      <div className="relative flex items-start gap-3">
        {/* Icon */}
        <div
          className={cn(
            'flex shrink-0 items-center justify-center size-9 rounded-lg',
            'transition-transform duration-300',
            'group-hover:scale-110',
          )}
          style={{
            backgroundColor: `${step.color}18`,
          }}
        >
          <Icon
            className="size-[18px] transition-colors duration-300"
            style={{ color: step.color }}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-fd-foreground leading-tight mb-1">
            {step.title}
          </h3>
          <p className="text-xs text-fd-muted-foreground leading-relaxed mb-2.5">
            {step.description}
          </p>
          <div className="flex flex-wrap gap-1">
            {step.technologies.map((tech) => (
              <TechnologyBadge key={tech} name={tech} />
            ))}
          </div>
        </div>
      </div>

      {/* Step number indicator */}
      <div
        className={cn(
          'absolute -top-2 -left-2 size-5 rounded-full',
          'flex items-center justify-center',
          'text-[10px] font-bold text-white',
          'transition-all duration-300',
          'shadow-sm',
        )}
        style={{ backgroundColor: step.color }}
      >
        {index + 1}
      </div>
    </motion.button>
  );
});
