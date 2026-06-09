"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card"
import { Badge } from "@repo/ui/components/badge"
import { Skeleton } from "@repo/ui/components/skeleton"
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/components/avatar"
import {
  RiUser3Fill,
  RiMailFill,
  RiCalendar2Fill,
  RiShieldCheckFill,
  RiShieldCrossFill,
  RiAtLine,
  RiFileCopyLine,
  RiCheckLine,
} from "@remixicon/react"
import type { IUser } from "@repo/shared/types/User"
import { UserService } from "@/hooks/services/user"

export default function DashboardPage() {
  const router = useRouter()
  const [isFetching, setIsFetching] = useState(true)
  const [user, setUser] = useState<IUser | null>(null)

  useEffect(() => {
    let isMounted = true
    const fetchUser = async () => {
      try {
        const currentUser = await UserService.getCurrentUser()
        if (!isMounted) {
          return
        }
        if (!currentUser) {
          router.replace("/login")
          return
        }
        setUser(currentUser)
      } finally {
        if (isMounted) {
          setIsFetching(false)
        }
      }
    }
    void fetchUser()
    return () => {
      isMounted = false
    }
  }, [router])

  const initials =
    user?.displayName?.[0]?.toUpperCase() ??
    user?.username?.[0]?.toUpperCase() ??
    "U"

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "-"

  return (
    <div className="container mx-auto max-w-7xl space-y-8 px-4 py-6 md:px-6 lg:px-8">
      {/* Header */}
      <section className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0 flex-1">
          {isFetching ? (
            <Skeleton className="h-10 w-72" />
          ) : (
            <h1 className="text-3xl font-bold tracking-tight lg:text-4xl">
              Welcome back,{" "}
              <span className="text-primary">
                {user?.displayName ?? user?.username}
              </span>
            </h1>
          )}

          {isFetching ? (
            <Skeleton className="mt-3 h-5 w-52" />
          ) : (
            <p className="mt-2 text-muted-foreground">
              Manage your account information
            </p>
          )}
        </div>

        {/* Profile Summary */}
        <Card className="w-full shrink-0 xl:w-90">
          <CardContent className="flex items-center gap-4 p-5">
            {isFetching ? (
              <Skeleton className="h-16 w-16 rounded-full" />
            ) : (
              <Avatar className="h-16 w-16 border">
                <AvatarImage
                  src={user?.avatarUrl ?? undefined}
                  alt={user?.displayName ?? user?.username ?? undefined}
                />

                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-semibold">
                  {user?.displayName ?? "No display name"}
                </h2>

                <Badge>{user?.verified ? "Verified" : "Unverified"}</Badge>
              </div>

              <p className="truncate text-sm text-muted-foreground">
                @{user?.username}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Stats Grid */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <InfoCard
          title="Email"
          value={user?.email ?? undefined}
          icon={<RiMailFill className="size-5" />}
          loading={isFetching}
          copyValue={user?.email ?? undefined}
        />

        <InfoCard
          title="Username"
          value={user?.username ? `@${user.username}` : undefined}
          icon={<RiAtLine className="size-5" />}
          loading={isFetching}
          copyValue={user?.username ?? undefined}
        />

        <InfoCard
          title="User ID"
          value={user?.id ? `${user.id.slice(0, 8)}…` : undefined}
          icon={<RiUser3Fill className="size-5" />}
          loading={isFetching}
          copyValue={user?.id}
        />

        <InfoCard
          title="Joined"
          value={joinedDate}
          icon={<RiCalendar2Fill className="size-5" />}
          loading={isFetching}
        />
      </section>

      {/* Profile Details */}
      <section>
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>

          <CardContent className="grid gap-8 sm:grid-cols-2">
            <ProfileField
              label="Display Name"
              value={user?.displayName ?? undefined}
              loading={isFetching}
            />

            <ProfileField
              label="Username"
              value={user?.username ? `@${user.username}` : undefined}
              loading={isFetching}
            />

            <ProfileField
              label="Email Address"
              value={user?.email ?? undefined}
              loading={isFetching}
            />

            <ProfileField
              label="Account Status"
              value={user?.verified ? "Verified" : "Unverified"}
              loading={isFetching}
            />
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

type InfoCardProps = {
  title: string
  value?: string
  icon: React.ReactNode
  loading: boolean
  copyValue?: string
}

function InfoCard({ title, value, icon, loading, copyValue }: InfoCardProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    if (!copyValue) return
    try {
      await navigator.clipboard.writeText(copyValue)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard access denied – silently ignore
    }
  }, [copyValue])

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border bg-muted">
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">{title}</p>

          {loading ? (
            <Skeleton className="mt-2 h-5 w-28" />
          ) : (
            <div className="flex items-center gap-2">
              <p className="truncate font-semibold">{value ?? "-"}</p>

              {copyValue && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label={`Copy ${title}`}
                >
                  {copied ? (
                    <RiCheckLine className="size-4 text-green-500" />
                  ) : (
                    <RiFileCopyLine className="size-4" />
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

type ProfileFieldProps = {
  label: string
  value?: string
  loading: boolean
}

function ProfileField({ label, value, loading }: ProfileFieldProps) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>

      {loading ? (
        <Skeleton className="h-5 w-32" />
      ) : (
        <p className="font-medium break-all">{value ?? "-"}</p>
      )}
    </div>
  )
}
