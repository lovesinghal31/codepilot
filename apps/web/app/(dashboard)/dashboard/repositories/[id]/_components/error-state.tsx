"use client"

import { RiErrorWarningLine, RiArrowLeftLine } from "@remixicon/react"
import { Card, CardContent } from "@repo/ui/components/card"
import { Button } from "@repo/ui/components/button"
import { useRouter } from "next/navigation"

export function RepositoryErrorState({ error }: { error?: string | null }) {
  const router = useRouter()

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex size-12 items-center justify-center border bg-destructive/10">
            <RiErrorWarningLine className="size-6 text-destructive" />
          </div>
          <h3 className="mt-4 text-sm font-semibold">
            Failed to load repository
          </h3>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            {error || "The repository could not be found."}
          </p>
          <div className="mt-4 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/dashboard/repositories")}
            >
              <RiArrowLeftLine className="size-3.5" />
              Back to Repositories
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
