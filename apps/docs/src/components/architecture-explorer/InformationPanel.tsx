'use client';

import { motion } from 'motion/react';
import { X, ArrowRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import { TechnologyBadge } from './TechnologyBadge';
import type { ArchitectureStep } from './types';

interface InformationPanelProps {
  step: ArchitectureStep;
  stepIndex: number;
  totalSteps: number;
  reduced: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
  allSteps: ArchitectureStep[];
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="text-[10px] font-semibold uppercase tracking-wider text-fd-muted-foreground mb-1.5">
      {children}
    </h4>
  );
}

export function InformationPanel({
  step,
  stepIndex,
  totalSteps,
  reduced,
  onClose,
  onNavigate,
  allSteps,
}: InformationPanelProps) {
  const Icon = step.icon;
  const prevStep = stepIndex > 0 ? allSteps[stepIndex - 1] : null;
  const nextStep = stepIndex < totalSteps - 1 ? allSteps[stepIndex + 1] : null;

  return (
    <motion.div
      key={step.id}
      initial={reduced ? false : { opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduced ? undefined : { opacity: 0, x: 20 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={cn(
        'rounded-xl border border-fd-border bg-fd-card',
        'overflow-hidden',
        'w-full lg:w-[380px] lg:shrink-0',
      )}
      role="dialog"
      aria-label={`Details for ${step.title}`}
    >
      {/* Header */}
      <div
        className="relative px-5 pt-5 pb-4 border-b border-fd-border"
        style={{
          background: `linear-gradient(135deg, ${step.color}08, transparent)`,
        }}
      >
        <button
          onClick={onClose}
          className={cn(
            'absolute top-3 right-3 p-1.5 rounded-lg',
            'text-fd-muted-foreground hover:text-fd-foreground',
            'hover:bg-fd-muted transition-colors duration-200',
            'focus-visible:outline-2 focus-visible:outline-offset-2',
            'focus-visible:outline-[var(--cp-accent)]',
          )}
          aria-label="Close detail panel"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-start gap-3">
          <div
            className="flex shrink-0 items-center justify-center size-10 rounded-lg"
            style={{ backgroundColor: `${step.color}18` }}
          >
            <Icon className="size-5" style={{ color: step.color }} />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="text-[10px] font-bold text-white px-1.5 py-0.5 rounded"
                style={{ backgroundColor: step.color }}
              >
                Step {stepIndex + 1}/{totalSteps}
              </span>
            </div>
            <h3 className="text-base font-semibold text-fd-foreground">
              {step.title}
            </h3>
            <p className="text-xs text-fd-muted-foreground mt-0.5">
              {step.description}
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 py-4 space-y-4 max-h-[60vh] overflow-y-auto arch-panel-scroll">
        {/* Purpose */}
        <div>
          <SectionLabel>Purpose</SectionLabel>
          <p className="text-sm text-fd-foreground leading-relaxed">
            {step.details.purpose}
          </p>
        </div>

        {/* What Happens */}
        <div>
          <SectionLabel>What Happens Internally</SectionLabel>
          <p className="text-sm text-fd-muted-foreground leading-relaxed">
            {step.details.internalProcess}
          </p>
        </div>

        {/* Input / Output */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-fd-muted/40 p-3">
            <SectionLabel>Input</SectionLabel>
            <p className="text-xs text-fd-foreground leading-relaxed">
              {step.details.input}
            </p>
          </div>
          <div className="rounded-lg bg-fd-muted/40 p-3">
            <SectionLabel>Output</SectionLabel>
            <p className="text-xs text-fd-foreground leading-relaxed">
              {step.details.output}
            </p>
          </div>
        </div>

        {/* Technologies */}
        <div>
          <SectionLabel>Technologies</SectionLabel>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {step.technologies.map((tech) => (
              <TechnologyBadge key={tech} name={tech} />
            ))}
          </div>
        </div>

        {/* Used In */}
        <div>
          <SectionLabel>Used In</SectionLabel>
          <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md bg-fd-muted/60 text-fd-foreground">
            {step.details.usedIn}
          </span>
        </div>

        {/* Related Docs */}
        <div>
          <SectionLabel>Related Documentation</SectionLabel>
          <div className="space-y-1 mt-1">
            {step.details.docsLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 text-xs',
                  'rounded-lg text-fd-muted-foreground',
                  'hover:text-fd-foreground hover:bg-fd-muted/50',
                  'transition-colors duration-200',
                )}
              >
                <ExternalLink className="size-3 shrink-0" />
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="px-5 py-3 border-t border-fd-border flex items-center justify-between">
        {prevStep ? (
          <button
            onClick={() => onNavigate(prevStep.id)}
            className={cn(
              'flex items-center gap-1.5 text-xs text-fd-muted-foreground',
              'hover:text-fd-foreground transition-colors duration-200',
              'focus-visible:outline-2 focus-visible:outline-offset-2',
              'focus-visible:outline-[var(--cp-accent)]',
            )}
            aria-label={`Go to previous step: ${prevStep.title}`}
          >
            <ArrowRight className="size-3 rotate-180" />
            {prevStep.title}
          </button>
        ) : (
          <span />
        )}
        {nextStep ? (
          <button
            onClick={() => onNavigate(nextStep.id)}
            className={cn(
              'flex items-center gap-1.5 text-xs text-fd-muted-foreground',
              'hover:text-fd-foreground transition-colors duration-200',
              'focus-visible:outline-2 focus-visible:outline-offset-2',
              'focus-visible:outline-[var(--cp-accent)]',
            )}
            aria-label={`Go to next step: ${nextStep.title}`}
          >
            {nextStep.title}
            <ArrowRight className="size-3" />
          </button>
        ) : (
          <span />
        )}
      </div>
    </motion.div>
  );
}
