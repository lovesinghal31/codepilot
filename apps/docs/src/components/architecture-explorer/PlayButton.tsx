'use client';

import { motion } from 'motion/react';
import { Play, RotateCcw, Pause } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { PipelineState } from './types';

interface PlayButtonProps {
  state: PipelineState;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function PlayButton({ state, onPlay, onPause, onReset }: PlayButtonProps) {
  const isIdle = state === 'idle';
  const isPlaying = state === 'playing';
  const isComplete = state === 'complete';

  return (
    <div className="flex items-center gap-2">
      {isComplete ? (
        <motion.button
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={onReset}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 text-xs font-medium',
            'rounded-lg border border-fd-border bg-fd-card',
            'text-fd-muted-foreground hover:text-fd-foreground',
            'hover:bg-fd-muted transition-all duration-200',
            'focus-visible:outline-2 focus-visible:outline-offset-2',
            'focus-visible:outline-[var(--cp-accent)]',
          )}
          aria-label="Reset pipeline animation"
        >
          <RotateCcw className="size-3.5" />
          Replay
        </motion.button>
      ) : (
        <motion.button
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={isPlaying ? onPause : onPlay}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 text-xs font-medium',
            'rounded-lg transition-all duration-200',
            'focus-visible:outline-2 focus-visible:outline-offset-2',
            'focus-visible:outline-[var(--cp-accent)]',
            isPlaying
              ? 'border border-fd-border bg-fd-card text-fd-muted-foreground hover:text-fd-foreground hover:bg-fd-muted'
              : 'bg-[var(--cp-accent)] text-white hover:opacity-90',
          )}
          aria-label={isPlaying ? 'Pause pipeline animation' : 'Play pipeline animation'}
        >
          {isPlaying ? (
            <>
              <Pause className="size-3.5" />
              Pause
            </>
          ) : (
            <>
              <Play className="size-3.5" />
              Watch the Pipeline
            </>
          )}
        </motion.button>
      )}

      {isPlaying && (
        <span className="text-[11px] text-fd-muted-foreground animate-pulse">
          Processing…
        </span>
      )}
    </div>
  );
}
