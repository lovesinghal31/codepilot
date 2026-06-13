import {
  RiDashboardLine,
  RiGitRepositoryLine,
  RiSettings3Line,
  RiBankCardLine,
  RiBarChartBoxLine,
  RiUser3Line,
} from "@remixicon/react"

import { ROUTES } from "@/constants/routes"

/** Use the actual type of a Remixicon component for type-safe icon references */
type RemixIconComponent = typeof RiDashboardLine
export type NavItem = {
  readonly label: string
  readonly href: string
  readonly icon: RemixIconComponent
  readonly disabled?: boolean
  readonly badge?: string
}

export type NavGroup = {
  readonly label?: string
  readonly items: readonly NavItem[]
}

/**
 * Primary navigation items — active, routable pages.
 */
export const DASHBOARD_NAV_ITEMS: readonly NavItem[] = [
  {
    label: "Dashboard",
    href: ROUTES.DASHBOARD.ROOT,
    icon: RiDashboardLine,
  },
  {
    label: "Profile",
    href: ROUTES.DASHBOARD.ME,
    icon: RiUser3Line,
  },
  {
    label: "Repositories",
    href: ROUTES.DASHBOARD.REPOSITORIES,
    icon: RiGitRepositoryLine,
  },
  {
    label: "Connected Repositories",
    href: ROUTES.DASHBOARD.CONNECTED_REPOSITORIES,
    icon: RiGitRepositoryLine,
  },
  {
    label: "Settings",
    href: ROUTES.DASHBOARD.SETTINGS,
    icon: RiSettings3Line,
  },
] as const

/**
 * Future/placeholder navigation items — visible but disabled.
 */
export const DASHBOARD_FUTURE_ITEMS: readonly NavItem[] = [
  {
    label: "Billing",
    href: "/dashboard/billing",
    icon: RiBankCardLine,
    disabled: true,
    badge: "Soon",
  },
  {
    label: "Usage",
    href: "/dashboard/usage",
    icon: RiBarChartBoxLine,
    disabled: true,
    badge: "Soon",
  },
] as const

/**
 * Grouped navigation for sidebar rendering.
 */
export const SIDEBAR_NAV_GROUPS: readonly NavGroup[] = [
  {
    items: DASHBOARD_NAV_ITEMS,
  },
  {
    label: "Coming Soon",
    items: DASHBOARD_FUTURE_ITEMS,
  },
] as const

/**
 * Route segment → human-readable label mapping for breadcrumbs.
 * Dynamic segments (e.g. [id]) are handled separately.
 */
export const ROUTE_SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  repositories: "Repositories",
  settings: "Settings",
  billing: "Billing",
  usage: "Usage",
  me: "Profile",
} as const
