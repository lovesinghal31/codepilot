import { SidebarInset } from "@repo/ui/components/sidebar"

interface DashboardShellProps {
  /** Header component (DashboardHeader with actions) */
  header: React.ReactNode
  children: React.ReactNode
}

/**
 * Shell component that wraps the main content area of the dashboard.
 * Handles the inset area next to the sidebar, the header, and the
 * scrollable content region.
 *
 * This is a server component — no "use client" directive needed.
 */
export function DashboardShell({ header, children }: DashboardShellProps) {
  return (
    <SidebarInset className="min-w-0">
      {header}
      <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-6 lg:px-8">
          {children}
        </div>
      </div>
    </SidebarInset>
  )
}
