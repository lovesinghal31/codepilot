"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@repo/ui/lib/utils"

import { NAV_LINKS } from "./nav-links"

export function DesktopNav() {
  const pathname = usePathname()

  return (
    <nav
      className="hidden lg:flex lg:items-center lg:gap-1"
      aria-label="Main navigation"
    >
      {NAV_LINKS.map((link) => {
        const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`)

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "relative inline-flex h-8 items-center px-3 text-xs font-medium transition-colors duration-200",
              "text-muted-foreground hover:text-foreground",
              "after:absolute after:inset-x-3 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-200 hover:after:scale-x-100",
              isActive && "text-foreground after:scale-x-100"
            )}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
