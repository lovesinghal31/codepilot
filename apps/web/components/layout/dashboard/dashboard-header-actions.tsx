"use client"

import { Skeleton } from "@repo/ui/components/skeleton"

import { ThemeToggle } from "@/components/layout/navbar/theme-toggle"
import {
  ProfileDropdown,
  ProfileDropdownSkeleton,
} from "@/components/layout/navbar/profile-dropdown"
import { SearchTrigger } from "@/components/layout/navbar/search-trigger"
import { useCurrentUser } from "@/hooks/use-current-user"

/**
 * Right-side actions for the dashboard header.
 * Reuses existing navbar components (search, theme toggle, profile dropdown)
 * to maintain consistency across the app.
 */
export function DashboardHeaderActions() {
  const { data: user, isPending } = useCurrentUser()

  return (
    <>
      <SearchTrigger />
      <ThemeToggle />
      {isPending ? (
        <ProfileDropdownSkeleton />
      ) : user ? (
        <ProfileDropdown user={user} />
      ) : (
        <Skeleton className="size-7 rounded-full" />
      )}
    </>
  )
}
