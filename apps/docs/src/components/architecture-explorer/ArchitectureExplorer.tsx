'use client';

import {
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
  useSyncExternalStore,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { architectureSteps } from './architecture-data';
import { ArchitectureNode } from './ArchitectureNode';
import { ConnectionLine } from './ConnectionLine';
import { InformationPanel } from './InformationPanel';
import { PlayButton } from './PlayButton';
import type {
  PipelineState,
  NodeHighlightState,
  ConnectionState,
} from './types';

/* ─── Reduced motion hook ─────────────────────────── */

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(callback: () => void) {
  const mql = window.matchMedia(reducedMotionQuery);
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
}

/* ─── Main Component ──────────────────────────────── */

export function ArchitectureExplorer() {
  const steps = architectureSteps;
  const reduced = useReducedMotion();

  // State
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pipelineState, setPipelineState] = useState<PipelineState>('idle');
  const [litIndex, setLitIndex] = useState<number>(-1);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);

  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Derived: which step index is expanded
  const expandedIndex = useMemo(
    () => (expandedId ? steps.findIndex((s) => s.id === expandedId) : -1),
    [expandedId, steps],
  );

  // Clean up timeouts on unmount
  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  /* ─── Node highlight logic ────────────────────── */

  const getNodeHighlight = useCallback(
    (index: number): NodeHighlightState => {
      if (expandedId === null && pipelineState === 'idle') return 'neutral';

      if (pipelineState === 'playing' || pipelineState === 'complete') {
        if (expandedId) {
          if (index === expandedIndex) return 'active';
          if (index < expandedIndex) return 'path';
          return 'inactive';
        }
        // During pipeline, lit nodes are highlighted
        if (index <= litIndex) return 'path';
        if (index === litIndex + 1) return 'neutral';
        return 'inactive';
      }

      // A node is expanded
      if (index === expandedIndex) return 'active';
      if (index < expandedIndex) return 'path';
      if (index === expandedIndex + 1) return 'path';
      return 'inactive';
    },
    [expandedId, expandedIndex, pipelineState, litIndex],
  );

  const getConnectionState = useCallback(
    (index: number): ConnectionState => {
      if (expandedId === null && pipelineState === 'idle') {
        return { highlight: 'neutral', animating: true };
      }

      if (pipelineState === 'playing') {
        if (index < litIndex) return { highlight: 'active', animating: true };
        if (index === litIndex) return { highlight: 'active', animating: true };
        return { highlight: 'dim', animating: false };
      }

      if (expandedId) {
        if (index < expandedIndex) return { highlight: 'active', animating: true };
        if (index === expandedIndex) return { highlight: 'active', animating: true };
        return { highlight: 'dim', animating: false };
      }

      return { highlight: 'neutral', animating: true };
    },
    [expandedId, expandedIndex, pipelineState, litIndex],
  );

  /* ─── Handlers ────────────────────────────────── */

  const handleSelect = useCallback(
    (id: string) => {
      setExpandedId((prev) => (prev === id ? null : id));
    },
    [],
  );

  const handleNavigate = useCallback((id: string) => {
    setExpandedId(id);
    // Scroll the node into view on mobile
    const el = document.getElementById(`arch-node-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, []);

  const handleClose = useCallback(() => {
    setExpandedId(null);
  }, []);

  /* ─── Pipeline animation ──────────────────────── */

  const handlePlay = useCallback(() => {
    setExpandedId(null);
    setPipelineState('playing');
    setLitIndex(-1);

    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];

    steps.forEach((_, i) => {
      const timeout = setTimeout(() => {
        setLitIndex(i);

        // Auto-scroll on mobile
        const el = document.getElementById(`arch-node-${steps[i].id}`);
        if (el && window.innerWidth < 768) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        // Finish after the last step
        if (i === steps.length - 1) {
          const doneTimeout = setTimeout(() => {
            setPipelineState('complete');
          }, 600);
          timeoutsRef.current.push(doneTimeout);
        }
      }, i * 550);

      timeoutsRef.current.push(timeout);
    });
  }, [steps]);

  const handlePause = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    setPipelineState('idle');
  }, []);

  const handleReset = useCallback(() => {
    setPipelineState('idle');
    setLitIndex(-1);
  }, []);

  /* ─── Keyboard navigation ─────────────────────── */

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const len = steps.length;

      switch (e.key) {
        case 'ArrowDown':
        case 'ArrowRight': {
          e.preventDefault();
          const next = (focusedIndex + 1) % len;
          setFocusedIndex(next);
          document.getElementById(`arch-node-${steps[next].id}`)?.focus();
          break;
        }
        case 'ArrowUp':
        case 'ArrowLeft': {
          e.preventDefault();
          const prev = (focusedIndex - 1 + len) % len;
          setFocusedIndex(prev);
          document.getElementById(`arch-node-${steps[prev].id}`)?.focus();
          break;
        }
        case 'Escape': {
          e.preventDefault();
          handleClose();
          break;
        }
      }
    },
    [focusedIndex, steps, handleClose],
  );

  /* ─── Render ──────────────────────────────────── */

  const expandedStep = expandedId
    ? steps.find((s) => s.id === expandedId) ?? null
    : null;

  return (
    <section
      className="w-full py-4"
      aria-label="CodePilot Architecture Explorer"
    >
      {/* Header + Play */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-8">
        <div>
          <p className="text-sm text-fd-muted-foreground">
            Click any step to explore • Press{' '}
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded border border-fd-border bg-fd-muted">
              ↑↓
            </kbd>{' '}
            to navigate
          </p>
        </div>
        <PlayButton
          state={pipelineState}
          onPlay={handlePlay}
          onPause={handlePause}
          onReset={handleReset}
        />
      </div>

      {/* Main layout */}
      <div
        ref={containerRef}
        className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start"
        onKeyDown={handleKeyDown}
      >
        {/* Pipeline column */}
        <div
          className={cn(
            'flex flex-col items-center w-full',
            expandedStep ? 'lg:w-auto lg:flex-1' : 'lg:w-full',
          )}
          role="list"
          aria-label="Pipeline steps"
        >
          {steps.map((step, i) => (
            <div key={step.id} role="listitem" className="flex flex-col items-center w-full">
              <ArchitectureNode
                step={step}
                index={i}
                highlightState={getNodeHighlight(i)}
                isExpanded={expandedId === step.id}
                pipelineLit={pipelineState === 'playing' && litIndex === i}
                reduced={reduced}
                onSelect={handleSelect}
              />
              {i < steps.length - 1 && (
                <ConnectionLine
                  state={getConnectionState(i)}
                  color={step.color}
                  nextColor={steps[i + 1].color}
                  reduced={reduced}
                />
              )}
            </div>
          ))}
        </div>

        {/* Information panel — desktop: side, mobile: below */}
        <AnimatePresence mode="wait">
          {expandedStep && (
            <motion.div
              key="panel-wrapper"
              initial={reduced ? false : { opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={reduced ? undefined : { opacity: 0, width: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-full lg:w-auto lg:sticky lg:top-20"
            >
              <InformationPanel
                step={expandedStep}
                stepIndex={expandedIndex}
                totalSteps={steps.length}
                reduced={reduced}
                onClose={handleClose}
                onNavigate={handleNavigate}
                allSteps={steps}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
