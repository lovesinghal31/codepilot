"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRepositoryStore } from "@/store/repository.store"

const TABS = [
  { label: "Overview", href: "" },
  { label: "Search", href: "/search" },
  { label: "Ingestion", href: "/ingestion" },
  { label: "Health", href: "/health" },
  { label: "Pull Requests", href: "/pull-requests" },
] as const

export function RepositoryTabNav() {
  const pathname = usePathname()
  const repositoryId = useRepositoryStore((s) => s.repositoryId)

  if (!repositoryId) return null

  const basePath = `/dashboard/repositories/${repositoryId}`

  return (
    <nav className="flex gap-1 border-b">
      {TABS.map((tab) => {
        const tabPath = `${basePath}${tab.href}`
        // Exact match for overview (base path), prefix match for sub-routes
        const isActive =
          tab.href === "" ? pathname === basePath : pathname.startsWith(tabPath)

        return (
          <Link
            key={tab.label}
            href={tabPath}
            className={`relative px-4 py-2 text-sm font-medium transition-colors hover:text-foreground ${
              isActive ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            {tab.label}
            {isActive && (
              <span className="absolute inset-x-0 -bottom-px h-0.5 bg-foreground" />
            )}
          </Link>
        )
      })}
    </nav>
  )
}
