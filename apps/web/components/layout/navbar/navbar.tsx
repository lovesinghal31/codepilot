"use client"

import Link from "next/link"

import { Button } from "@repo/ui/components/button"
import { Skeleton } from "@repo/ui/components/skeleton"

import { useCurrentUser } from "@/hooks/use-current-user"
import { ROUTES } from "@/constants/routes"

import { Logo } from "./logo"
import { DesktopNav } from "./desktop-nav"
import { MobileNav } from "./mobile-nav"
import { SearchTrigger, SearchTriggerMobile } from "./search-trigger"
import { ThemeToggle } from "./theme-toggle"
import { ProfileDropdown, ProfileDropdownSkeleton } from "./profile-dropdown"

export function Navbar() {
  const { user, isLoading, isAuthenticated } = useCurrentUser()

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl supports-backdrop-filter:bg-background/60"
      role="banner"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 md:px-6 lg:px-8">
        {/* Left: Logo + Mobile hamburger */}
        <div className="flex items-center gap-3">
          <MobileNav user={user} isAuthenticated={isAuthenticated} />
          <Logo />
        </div>

        {/* Center: Desktop navigation */}
        <DesktopNav />

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <SearchTrigger />
          <SearchTriggerMobile />

          <div className="hidden lg:flex">
            <ThemeToggle />
          </div>

          {/* Auth actions */}
          {isLoading ? (
            <div className="flex items-center gap-2">
              <Skeleton className="hidden h-7 w-14 lg:block" />
              <ProfileDropdownSkeleton />
            </div>
          ) : isAuthenticated && user ? (
            <ProfileDropdown user={user} />
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Link href={ROUTES.LOGIN}>
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
