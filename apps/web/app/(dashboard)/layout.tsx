import { cookies } from "next/headers"

import { SidebarProvider } from "@repo/ui/components/sidebar"

import { AuthProvider } from "@/providers/auth-provider"
import {
  DashboardSidebar,
  DashboardHeader,
  DashboardShell,
  DashboardHeaderActions,
} from "@/components/layout/dashboard"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const sidebarState = cookieStore.get("sidebar_state")
  const defaultOpen = sidebarState ? sidebarState.value === "true" : true

  return (
    <AuthProvider>
      <SidebarProvider defaultOpen={defaultOpen}>
        <DashboardSidebar />
        <DashboardShell
          header={
            <DashboardHeader
              actions={<DashboardHeaderActions />}
            />
          }
        >
          {children}
        </DashboardShell>
      </SidebarProvider>
    </AuthProvider>
  )
}
