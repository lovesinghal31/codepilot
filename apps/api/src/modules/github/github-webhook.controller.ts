import type { Request, Response } from "express"
import { StatusCodes } from "http-status-codes"

import { GithubWebhookVerifier } from "./github-webhook-verifier.js"
import { GithubWebhookService } from "./services/github-webhook.service.js"

export class GithubWebhookController {
  private readonly githubWebhookService = new GithubWebhookService()

  public handle = async (req: Request, res: Response): Promise<void> => {
    const signature = req.header("x-hub-signature-256")

    if (!signature) {
      res.sendStatus(StatusCodes.UNAUTHORIZED)
      return
    }

    const rawBody = req.body as Buffer

    const verified = GithubWebhookVerifier.verify(rawBody, signature)

    if (!verified) {
      res.sendStatus(StatusCodes.UNAUTHORIZED)
      return
    }

    const event = req.header("x-github-event")

    if (!event) {
      res.sendStatus(StatusCodes.BAD_REQUEST)
      return
    }

    const payload = JSON.parse(rawBody.toString("utf8"))

    await this.githubWebhookService.process(event, payload)

    res.sendStatus(StatusCodes.OK)
  }
}

export const githubWebhookController = new GithubWebhookController()
