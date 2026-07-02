import type { LucideIcon } from 'lucide-react';

export interface ArchitectureStep {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  technologies: string[];
  color: string;
  details: {
    purpose: string;
    internalProcess: string;
    input: string;
    output: string;
    usedIn: string;
    docsLinks: { label: string; href: string }[];
  };
}

export type PipelineState = 'idle' | 'playing' | 'complete';

export type NodeHighlightState = 'active' | 'path' | 'inactive' | 'neutral';

export interface ConnectionState {
  highlight: 'active' | 'dim' | 'neutral';
  animating: boolean;
}
