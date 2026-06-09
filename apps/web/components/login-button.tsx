"use client"

import { Button } from "@repo/ui/components/button"
import { UserService } from "@/hooks/services/user"

export default function LoginButton() {
  return (
    <Button onClick={UserService.loginWithGitHub}>Continue with GitHub</Button>
  )
}
