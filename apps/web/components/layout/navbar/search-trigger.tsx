"use client"

import { useCallback, useEffect } from "react"

import { RiSearchLine } from "@remixicon/react"
import { Button } from "@repo/ui/components/button"

export function SearchTrigger() {
  const handleSearch = useCallback(() => {
    // Placeholder for future command palette integration
    console.info("[CodePilot] Search triggered — command palette coming soon")
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.key === "k" &&
        (event.metaKey || event.ctrlKey) &&
        !event.repeat
      ) {
        event.preventDefault()
        handleSearch()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [handleSearch])

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleSearch}
      className="hidden h-8 w-56 justify-between gap-2 text-muted-foreground lg:inline-flex"
      aria-label="Search (⌘K)"
    >
      <span className="flex items-center gap-2">
        <RiSearchLine className="size-3.5" />
        <span className="text-xs">Search...</span>
      </span>
      <kbd className="pointer-events-none inline-flex h-5 items-center gap-0.5 border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
        ⌘K
      </kbd>
    </Button>
  )
}

export function SearchTriggerMobile() {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className="lg:hidden"
      aria-label="Search"
      onClick={() =>
        console.info("[CodePilot] Search triggered — command palette coming soon")
      }
    >
      <RiSearchLine className="size-4" />
    </Button>
  )
}
