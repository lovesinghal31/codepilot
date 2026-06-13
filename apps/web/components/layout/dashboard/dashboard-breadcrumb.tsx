"use client"

import { Fragment } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@repo/ui/components/breadcrumb"

import { ROUTE_SEGMENT_LABELS } from "./navigation-config"

/**
 * Resolves a URL segment to a human-readable label.
 *
 * Priority:
 * 1. Explicit label from ROUTE_SEGMENT_LABELS
 * 2. Dynamic segment detection (UUID/numeric → generic label)
 * 3. Fallback: title-cased segment
 */
function resolveSegmentLabel(segment: string, index: number, segments: string[]): string {
  // Check explicit labels first
  const explicit = ROUTE_SEGMENT_LABELS[segment]
  if (explicit) return explicit

  // Dynamic segments — look at previous segment for context
  const isDynamic = /^[0-9a-f-]{8,}$|^\d+$/.test(segment)
  if (isDynamic && index > 0) {
    const parentSegment = segments[index - 1]
    const parentLabel = parentSegment
      ? ROUTE_SEGMENT_LABELS[parentSegment] ?? parentSegment
      : segment

    // Singularize naively: "Repositories" → "Repository"
    if (parentLabel.endsWith("ies")) {
      return parentLabel.slice(0, -3) + "y"
    }
    if (parentLabel.endsWith("s")) {
      return parentLabel.slice(0, -1)
    }
    return parentLabel
  }

  // Fallback: title-case
  return segment
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export function DashboardBreadcrumb() {
  const pathname = usePathname()

  // Remove /dashboard prefix and split into segments
  const rawSegments = pathname
    .replace(/^\/dashboard\/?/, "")
    .split("/")
    .filter(Boolean)

  // Always include "Dashboard" as root
  const crumbs = [
    { label: "Dashboard", href: "/dashboard" },
    ...rawSegments.map((segment, index) => ({
      label: resolveSegmentLabel(segment, index, rawSegments),
      href: "/dashboard/" + rawSegments.slice(0, index + 1).join("/"),
    })),
  ]

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1

          return (
            <Fragment key={crumb.href}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={crumb.href} />}>
                    {crumb.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast ? <BreadcrumbSeparator /> : null}
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
