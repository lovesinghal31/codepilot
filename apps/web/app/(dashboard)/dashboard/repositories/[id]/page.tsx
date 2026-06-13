import { Card, CardContent } from "@repo/ui/components/card"

type RepositoryDetailPageProps = {
  params: Promise<{ id: string }>
}

export default async function RepositoryDetailPage({
  params,
}: RepositoryDetailPageProps) {
  const { id } = await params

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Repository</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Repository details for <code className="text-xs">{id}</code>
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-sm text-muted-foreground">
            Repository detail view will be built here.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
