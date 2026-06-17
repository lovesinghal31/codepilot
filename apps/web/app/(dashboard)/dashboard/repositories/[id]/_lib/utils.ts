import {
  RiTimeLine,
  RiLoader4Line,
  RiCheckLine,
  RiCloseLine,
} from "@remixicon/react"

export function formatDate(date: string | Date | null | undefined) {
  if (!date) return "—"
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatDuration(ms: number | null | undefined) {
  if (!ms) return "—"
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

export const STATUS_CONFIG = {
  PENDING: { icon: RiTimeLine, label: "Pending", variant: "outline" as const },
  INGESTING: {
    icon: RiLoader4Line,
    label: "Ingesting",
    variant: "secondary" as const,
  },
  READY: { icon: RiCheckLine, label: "Ready", variant: "default" as const },
  FAILED: {
    icon: RiCloseLine,
    label: "Failed",
    variant: "destructive" as const,
  },
} as const

export const INGESTION_STATUS_CONFIG = {
  QUEUED: { icon: RiTimeLine, label: "Queued", variant: "outline" as const },
  RUNNING: {
    icon: RiLoader4Line,
    label: "Running",
    variant: "secondary" as const,
  },
  SUCCESS: { icon: RiCheckLine, label: "Success", variant: "default" as const },
  FAILED: {
    icon: RiCloseLine,
    label: "Failed",
    variant: "destructive" as const,
  },
} as const

export const EXTENSION_TO_LANGUAGE: Record<string, string> = {
  ts: "typescript",
  tsx: "typescript",
  js: "javascript",
  jsx: "javascript",
  py: "python",
  rb: "ruby",
  go: "go",
  rs: "rust",
  java: "java",
  kt: "kotlin",
  cs: "csharp",
  cpp: "cpp",
  c: "c",
  h: "c",
  hpp: "cpp",
  css: "css",
  scss: "scss",
  html: "html",
  json: "json",
  yaml: "yaml",
  yml: "yaml",
  md: "markdown",
  sql: "sql",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
  dockerfile: "dockerfile",
  xml: "xml",
  toml: "ini",
  prisma: "prisma",
  graphql: "graphql",
  gql: "graphql",
  vue: "xml",
  svelte: "xml",
  swift: "swift",
  php: "php",
  lua: "lua",
  r: "r",
  dart: "dart",
  ex: "elixir",
  exs: "elixir",
  erl: "erlang",
  hs: "haskell",
  scala: "scala",
  clj: "clojure",
}

export function getLanguageFromPath(path: string): string | undefined {
  const ext = path.split(".").pop()?.toLowerCase()
  if (!ext) return undefined
  return EXTENSION_TO_LANGUAGE[ext]
}
