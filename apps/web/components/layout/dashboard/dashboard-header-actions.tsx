"use client"

import { Skeleton } from "@repo/ui/components/skeleton"

import { useAuth } from "@/hooks/use-auth"

import { ThemeToggle } from "@/components/layout/navbar/theme-toggle"
import {
  ProfileDropdown,
  ProfileDropdownSkeleton,
} from "@/components/layout/navbar/profile-dropdown"
import {
  SearchTrigger,
} from "@/components/layout/navbar/search-trigger"

/**
 * Right-side actions for the dashboard header.
 * Reuses existing navbar components (search, theme toggle, profile dropdown)
 * to maintain consistency across the app.
 */
export function DashboardHeaderActions() {
  const { user, isLoading, isAuthenticated } = useAuth()

  return (
    <>
      <SearchTrigger />
      <ThemeToggle />
      {isLoading ? (
        <ProfileDropdownSkeleton />
      ) : isAuthenticated && user ? (
        <ProfileDropdown user={user} />
      ) : (
        <Skeleton className="size-7 rounded-full" />
      )}
    </>
  )
}
