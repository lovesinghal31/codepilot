"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { RiCodeSSlashLine } from "@remixicon/react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@repo/ui/components/sidebar"
import { Badge } from "@repo/ui/components/badge"

import { SIDEBAR_NAV_GROUPS, type NavItem } from "./navigation-config"

function SidebarLogo() {
  return (
    <Link
      href="/dashboard"
      className="group flex items-center justify-center transition-opacity hover:opacity-80"
      aria-label="CodePilot — Dashboard"
    >
      <div className="flex size-7 shrink-0 items-center justify-center bg-primary text-primary-foreground transition-transform duration-200 group-hover:scale-105">
        <RiCodeSSlashLine className="size-3.5" />
      </div>
      <span className="truncate px-2.5 text-sm font-bold tracking-tight group-data-[collapsible=icon]:hidden">
        CodePilot
      </span>
      <Badge
        variant="secondary"
        className="px-1.5 py-0 text-[10px] leading-4 group-data-[collapsible=icon]:hidden"
      >
        Beta
      </Badge>
    </Link>
  )
}

function NavItemButton({
  item,
  isActive,
}: {
  item: NavItem
  isActive: boolean
}) {
  const Icon = item.icon

  if (item.disabled) {
    return (
      <SidebarMenuButton
        tooltip={item.label}
        isActive={false}
        className="pointer-events-none opacity-40"
      >
        <Icon className="size-4" />
        <span>{item.label}</span>
        {item.badge ? (
          <SidebarMenuBadge>
            <span className="text-[10px] font-medium text-muted-foreground">
              {item.badge}
            </span>
          </SidebarMenuBadge>
        ) : null}
      </SidebarMenuButton>
    )
  }

  return (
    <SidebarMenuButton
      tooltip={item.label}
      isActive={isActive}
      render={<Link href={item.href} />}
    >
      <Icon className="size-4" />
      <span>{item.label}</span>
    </SidebarMenuButton>
  )
}

function SidebarUsageFooter() {
  return (
    <div className="p-3 group-data-[collapsible=icon]:hidden">
      <div className="rounded-sm border border-border/50 bg-muted/30 px-3 py-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-muted-foreground">
            Free Plan
          </span>
          <span className="text-[10px] text-muted-foreground/70 tabular-nums">
            0 / 5 repos
          </span>
        </div>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-border/50">
          <div
            className="h-full rounded-full bg-primary/60 transition-all duration-500"
            style={{ width: "0%" }}
          />
        </div>
      </div>
    </div>
  )
}

export function DashboardSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      {/* Logo */}
      <SidebarHeader className="relative top-1">
        <SidebarLogo />
      </SidebarHeader>

      <SidebarSeparator className="my-1.75" />

      {/* Navigation */}
      <SidebarContent>
        {SIDEBAR_NAV_GROUPS.map((group, groupIndex) => (
          <SidebarGroup key={group.label ?? groupIndex}>
            {group.label ? (
              <SidebarGroupLabel className="text-[10px] tracking-widest text-muted-foreground/50 uppercase">
                {group.label}
              </SidebarGroupLabel>
            ) : null}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/dashboard" &&
                      pathname.startsWith(`${item.href}/`))

                  return (
                    <SidebarMenuItem key={item.href}>
                      <NavItemButton item={item} isActive={isActive} />
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      {/* Footer — usage placeholder */}
      <SidebarFooter>
        <SidebarUsageFooter />
      </SidebarFooter>

      {/* Drag rail for collapse */}
      <SidebarRail />
    </Sidebar>
  )
}
