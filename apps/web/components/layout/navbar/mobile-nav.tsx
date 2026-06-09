"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import {
  RiMenuLine,
  RiSearchLine,
  RiDashboardLine,
  RiSettings3Line,
  RiBankCardLine,
  RiLogoutBoxLine,
  RiUserLine,
} from "@remixicon/react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@repo/ui/components/sheet"
import { Button } from "@repo/ui/components/button"
import { Separator } from "@repo/ui/components/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/components/avatar"
import { cn } from "@repo/ui/lib/utils"

import { UserService } from "@/hooks/services/user"
import { ROUTES } from "@/constants/routes"
import type { IUser } from "@repo/shared/types/User"

import { NAV_LINKS } from "./nav-links"
import { ThemeToggle } from "./theme-toggle"

type MobileNavProps = {
  user: IUser | null
  isAuthenticated: boolean
}

export function MobileNav({ user, isAuthenticated }: MobileNavProps) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  // Auto-close sheet on navigation
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  function handleLogout() {
    router.push(ROUTES.LOGOUT)
  }

  return (
    <div className="lg:hidden">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
      >
        <RiMenuLine className="size-5" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <SheetHeader className="border-b px-6 py-4">
            <SheetTitle className="flex items-center gap-2 text-sm font-bold">
              CodePilot
            </SheetTitle>
            <SheetDescription className="sr-only">
              Navigation menu
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-1 flex-col overflow-y-auto">
            {/* Navigation Links */}
            <nav
              className="flex flex-col gap-1 p-4"
              aria-label="Mobile navigation"
            >
              {NAV_LINKS.map((link) => {
                const isActive =
                  pathname === link.href || pathname.startsWith(`${link.href}/`)

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex h-10 items-center px-3 text-sm font-medium transition-colors duration-150",
                      "text-muted-foreground hover:bg-muted hover:text-foreground",
                      isActive && "bg-muted text-foreground"
                    )}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </nav>

            <Separator />

            {/* Search & Theme */}
            <div className="flex flex-col gap-1 p-4">
              <div className="flex h-10 items-center px-3">
                <span className="mr-auto text-sm text-muted-foreground">
                  Theme
                </span>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
