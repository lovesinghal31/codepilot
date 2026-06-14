import {
  RiGitRepositoryLine,
  RiSettings3Line,
  RiBarChartBoxLine,
  RiArrowRightLine,
} from "@remixicon/react"
import Link from "next/link"

import { Card, CardContent } from "@repo/ui/components/card"

import { ROUTES } from "@/constants/routes"

const QUICK_LINKS = [
  {
    title: "Repositories",
    description: "Manage your connected repositories and review configurations.",
    href: ROUTES.DASHBOARD.REPOSITORIES,
    icon: RiGitRepositoryLine,
  },
  {
    title: "Settings",
    description: "Configure your account preferences and integrations.",
    href: ROUTES.DASHBOARD.SETTINGS,
    icon: RiSettings3Line,
  },
  {
    title: "Usage",
    description: "Track your plan usage, API calls, and review analytics.",
    href: "/dashboard/usage",
    icon: RiBarChartBoxLine,
    disabled: true,
  },
] as const

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Overview of your CodePilot workspace.
        </p>
      </div>

      {/* Quick Links */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {QUICK_LINKS.map((link) => {
          const Icon = link.icon
          const isDisabled = "disabled" in link && link.disabled

          const content = (
            <Card
              className={`group relative transition-colors duration-200 ${
                isDisabled
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:border-primary/30 hover:bg-muted/30"
              }`}
            >
              <CardContent className="flex flex-col gap-3 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center border bg-muted/50">
                    <Icon className="size-5 text-muted-foreground" />
                  </div>
                  {!isDisabled ? (
                    <RiArrowRightLine className="size-4 text-muted-foreground/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground" />
                  ) : null}
                </div>
                <div>
                  <h3 className="text-sm font-semibold">{link.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {link.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          )

          if (isDisabled) {
            return <div key={link.title}>{content}</div>
          }

          return (
            <Link key={link.title} href={link.href} className="block">
              {content}
            </Link>
          )
        })}
      </div>

      {/* Empty state placeholder */}
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex size-12 items-center justify-center border bg-muted/50">
            <RiGitRepositoryLine className="size-6 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-sm font-semibold">No repositories yet</h3>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Connect your first repository to start getting AI-powered code reviews
            and insights.
          </p>
          <Link
            href={ROUTES.DASHBOARD.REPOSITORIES}
            className="mt-4 inline-flex h-8 items-center gap-1.5 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <RiGitRepositoryLine className="size-3.5" />
            Connect Repository
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
