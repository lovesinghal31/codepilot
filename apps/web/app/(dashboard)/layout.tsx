import { SidebarProvider } from "@repo/ui/components/sidebar"

import { AuthProvider } from "@/providers/auth-provider"
import {
  DashboardSidebar,
  DashboardHeader,
  DashboardShell,
  DashboardHeaderActions,
} from "@/components/layout/dashboard"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthProvider>
      <SidebarProvider defaultOpen={true}>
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
