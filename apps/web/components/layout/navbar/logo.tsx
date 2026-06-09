import Link from "next/link"

import { RiCodeSSlashLine } from "@remixicon/react"
import { Badge } from "@repo/ui/components/badge"

export function Logo() {
  return (
    <Link
      href="/"
      className="group flex items-center gap-2 transition-opacity hover:opacity-80"
      aria-label="CodePilot — Home"
    >
      <div className="flex size-8 items-center justify-center bg-primary text-primary-foreground transition-transform duration-200 group-hover:scale-105">
        <RiCodeSSlashLine className="size-4" />
      </div>

      <span className="hidden text-sm font-bold tracking-tight sm:inline-block">
        CodePilot
      </span>

      <Badge
        variant="secondary"
        className="hidden px-1.5 py-0 text-[10px] leading-4 sm:inline-flex"
      >
        Beta
      </Badge>
    </Link>
  )
}
