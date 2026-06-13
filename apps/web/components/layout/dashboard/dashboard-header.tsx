"use client"

import { Separator } from "@repo/ui/components/separator"
import { SidebarTrigger } from "@repo/ui/components/sidebar"

import { DashboardBreadcrumb } from "./dashboard-breadcrumb"

type DashboardHeaderProps = {
  /** Slot for right-side content (e.g. profile dropdown, actions) */
  actions?: React.ReactNode
}

export function DashboardHeader({ actions }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b border-border/50 bg-background/80 px-4 backdrop-blur-xl supports-backdrop-filter:bg-background/60">
      {/* Left: sidebar trigger + breadcrumb */}
      <div className="flex items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-1 !h-4" />
        <DashboardBreadcrumb />
      </div>

      {/* Right: actions slot */}
      {actions ? (
        <div className="ml-auto flex items-center gap-2">
          {actions}
        </div>
      ) : null}
    </header>
  )
}
