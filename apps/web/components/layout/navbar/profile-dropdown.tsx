"use client"

import { useRouter } from "next/navigation"

import {
  RiBankCardLine,
  RiDashboardLine,
  RiLogoutBoxLine,
  RiSettings3Line,
  RiUserLine,
} from "@remixicon/react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu"

import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/components/avatar"

import { Button } from "@repo/ui/components/button"
import { Skeleton } from "@repo/ui/components/skeleton"

import { ROUTES } from "@/constants/routes"

import type { IUser } from "@repo/shared/types/domain/auth/user.types"

interface ProfileDropdownProps {
  user: IUser
}

function getInitials(user: IUser): string {
  if (user.displayName) {
    return user.displayName
      .split(" ")
      .map((name) => name[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return user.email?.[0]?.toUpperCase() ?? "U"
}

export function ProfileDropdown({ user }: ProfileDropdownProps) {
  const router = useRouter()

  function handleLogout() {
    router.push(ROUTES.LOGOUT)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="relative overflow-visible"
            aria-label="User menu"
          >
            <Avatar size="sm">
              {user.avatarUrl ? (
                <AvatarImage
                  src={user.avatarUrl}
                  alt={user.displayName ?? user.username ?? "User"}
                />
              ) : null}

              <AvatarFallback>{getInitials(user)}</AvatarFallback>
            </Avatar>
          </Button>
        }
      />

      <DropdownMenuContent align="end" sideOffset={8} className="w-56">
        {/* User Info Group */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col gap-1">
              <p className="text-xs leading-none font-medium">
                {user.displayName ?? user.username ?? "User"}
              </p>

              {user.email ? (
                <p className="text-xs leading-none text-muted-foreground">
                  {user.email}
                </p>
              ) : null}
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {/* Navigation Group */}
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() => void router.push(ROUTES.DASHBOARD.ROOT)}
          >
            <RiDashboardLine className="size-4" />
            Dashboard
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => void router.push(ROUTES.DASHBOARD.ME)}
          >
            <RiUserLine className="size-4" />
            My Profile
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => void router.push(ROUTES.DASHBOARD.SETTINGS)}
          >
            <RiSettings3Line className="size-4" />
            Settings
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => void router.push("/billing")}>
            <RiBankCardLine className="size-4" />
            Billing
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {/* Logout */}
        <DropdownMenuItem onClick={handleLogout} variant="destructive">
          <RiLogoutBoxLine className="size-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ProfileDropdownSkeleton() {
  return <Skeleton className="size-7 rounded-full" />
}
