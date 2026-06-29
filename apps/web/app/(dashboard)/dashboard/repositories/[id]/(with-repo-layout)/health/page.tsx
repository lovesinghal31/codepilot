"use client"

import {
  RiHeartPulseLine,
  RiShieldCheckLine,
  RiErrorWarningLine,
  RiLightbulbLine,
  RiSparklingLine,
} from "@remixicon/react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card"
import { Badge } from "@repo/ui/components/badge"
import { Skeleton } from "@repo/ui/components/skeleton"
import { Separator } from "@repo/ui/components/separator"
import { formatDate } from "../../_lib/utils"
import { useParams } from "next/navigation"
import { useCurrentRepository } from "@/hooks/use-current-repository"
import { useQuery } from "@tanstack/react-query"
import { repoQueryOptions } from "@/lib/react-query/repository/options"

function getScoreColor(score: number) {
  if (score >= 80) return "text-emerald-500"
  if (score >= 60) return "text-amber-500"
  return "text-red-500"
}

function getScoreLabel(score: number) {
  if (score >= 90) return "Excellent"
  if (score >= 80) return "Good"
  if (score >= 60) return "Fair"
  if (score >= 40) return "Needs Work"
  return "Critical"
}

function getScoreBadgeVariant(score: number) {
  if (score >= 80) return "default" as const
  if (score >= 60) return "secondary" as const
  return "destructive" as const
}

export default function RepositoryHealthPage() {
  const { id } = useParams<{ id: string }>()

  const { data: repository } = useCurrentRepository()

  const { data: health, isPending: isHealthLoading } = useQuery(
    repoQueryOptions.health(id)
  )

  if (!repository) return null

  return (
    <>
      {(isHealthLoading || health) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RiSparklingLine className="size-4 text-muted-foreground" />
              Repository Health
            </CardTitle>
            <CardDescription>
              AI-generated health analysis of your repository
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isHealthLoading ? (
              <div className="space-y-6">
                {/* Score skeleton */}
                <div className="flex items-center gap-4">
                  <Skeleton className="size-20 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
                <Separator />
                {/* Lists skeleton */}
                <div className="grid gap-6 sm:grid-cols-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="space-y-3">
                      <Skeleton className="h-4 w-28" />
                      <div className="space-y-2">
                        {Array.from({ length: 3 }).map((_, j) => (
                          <Skeleton key={j} className="h-4 w-full" />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : health ? (
              <div className="space-y-6">
                {/* Score display */}
                <div className="flex items-center gap-5">
                  <div
                    className={`flex size-20 items-center justify-center rounded-full border-4 ${
                      health.score >= 80
                        ? "border-emerald-500/30"
                        : health.score >= 60
                          ? "border-amber-500/30"
                          : "border-red-500/30"
                    }`}
                  >
                    <span
                      className={`text-3xl font-bold tabular-nums ${getScoreColor(health.score)}`}
                    >
                      {health.score}
                    </span>
                  </div>
                  <div>
                    <Badge variant={getScoreBadgeVariant(health.score)}>
                      <RiHeartPulseLine className="size-3" />
                      {getScoreLabel(health.score)}
                    </Badge>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Overall health score out of 100
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Strengths, Issues, Recommendations */}
                <div className="grid gap-6 sm:grid-cols-3">
                  {/* Strengths */}
                  {Array.isArray(health.strengths) &&
                    (health.strengths as string[]).length > 0 && (
                      <div className="space-y-3">
                        <p className="flex items-center gap-1.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                          <RiShieldCheckLine className="size-3 text-emerald-500" />
                          Strengths
                        </p>
                        <ul className="space-y-2">
                          {(health.strengths as string[]).map((strength, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-sm leading-relaxed"
                            >
                              <span className="mt-1.5 block size-1.5 shrink-0 rounded-full bg-emerald-500" />
                              {strength}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Issues */}
                  {Array.isArray(health.issues) &&
                    (health.issues as string[]).length > 0 && (
                      <div className="space-y-3">
                        <p className="flex items-center gap-1.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                          <RiErrorWarningLine className="size-3 text-red-500" />
                          Issues
                        </p>
                        <ul className="space-y-2">
                          {(health.issues as string[]).map((issue, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-sm leading-relaxed"
                            >
                              <span className="mt-1.5 block size-1.5 shrink-0 rounded-full bg-red-500" />
                              {issue}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Recommendations */}
                  {Array.isArray(health.recommendations) &&
                    (health.recommendations as string[]).length > 0 && (
                      <div className="space-y-3">
                        <p className="flex items-center gap-1.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                          <RiLightbulbLine className="size-3 text-amber-500" />
                          Recommendations
                        </p>
                        <ul className="space-y-2">
                          {(health.recommendations as string[]).map(
                            (rec, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 text-sm leading-relaxed"
                              >
                                <span className="mt-1.5 block size-1.5 shrink-0 rounded-full bg-amber-500" />
                                {rec}
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}
                </div>
              </div>
            ) : null}
          </CardContent>
          {health && (
            <CardFooter className="text-xs text-muted-foreground">
              Generated {formatDate(health.generatedAt)}
            </CardFooter>
          )}
        </Card>
      )}

      {/* Empty state when no health data and not loading */}
      {!isHealthLoading && !health && (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="flex size-10 items-center justify-center border bg-muted/50">
                <RiHeartPulseLine className="size-5 text-muted-foreground" />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                No health analysis available yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Generate a health report to see your repository&apos;s score,
                strengths, issues, and recommendations
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  )
}
