import { RiSettings3Line } from "@remixicon/react"
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/components/card"
import { Separator } from "@repo/ui/components/separator"

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account preferences and configurations.
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <RiSettings3Line className="size-4 text-muted-foreground" />
              General
            </CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Account settings and preferences will be available here.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
