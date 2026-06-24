import { GithubClientFactory } from "../github-client.factory.js"

export class GithubReviewPublisher {
  public async publish(params: {
    installationId: number
    owner: string
    repo: string
    pullNumber: number
    review: string
  }) {
    const github = await GithubClientFactory.create(params.installationId)

    const response = await github.rest.issues.createComment({
      owner: params.owner,
      repo: params.repo,
      issue_number: params.pullNumber,
      body: params.review,
    })

    return response.data
  }
}
