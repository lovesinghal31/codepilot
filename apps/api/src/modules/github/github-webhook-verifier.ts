import crypto from "crypto"
import { env } from "@repo/shared/config/env"

export class GithubWebhookVerifier {
  static verify(payload: Buffer, signature: string): boolean {
    const digest =
      "sha256=" +
      crypto
        .createHmac("sha256", env.GITHUB_WEBHOOK_SECRET)
        .update(payload)
        .digest("hex")

    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest))
  }
}
