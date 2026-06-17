import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { OllamaProvider } from "./ollama.provider.js"
import { RetrievalService } from "./retrieval.service.js"
import { overviewPromptService } from "./overview-prompt.service.js"
import { GenerateRepositoryOverviewDto } from "@repo/shared/schemas/overview"
import { env } from "@repo/shared/config/env"
import { telemetryService } from "@repo/shared/telemetry/telemetry.service"
import { TELEMETRY_OPERATIONS } from "@repo/shared/telemetry/telemetry.constants"
import { Stopwatch } from "@repo/shared/telemetry/stopwatch"

interface OverviewResult {
  summary: string
  architecture: string
  techStack: string[]
  mainModules: string[]
  patterns: string[]
  entryPoints: string[]
}

export class OverviewService {
  private readonly MAX_OVERVIEW_CHARS = 8000
  constructor(
    private readonly ollamaProvider = new OllamaProvider(),
    private readonly retrievalService = new RetrievalService()
  ) {}

  async generateOverview(data: GenerateRepositoryOverviewDto): Promise<void> {
    const timer = new Stopwatch()
    logger.info(
      {
        repositoryId: data.repositoryId,
      },
      "Generating repository overview"
    )

    /**
     * multi-query retireval
     */

    const overviewQueries = [
      "overall architecture",
      "authentication flow",
      "database structure",
      "api architecture",
      "queue processing",
      "services architecture",
    ]

    const contexts: string[] = []

    for (const query of overviewQueries) {
      try {
        const result = await this.retrievalService.retrieveContext({
          repositoryId: data.repositoryId,
          query,
        })
        contexts.push(result.context)
      } catch (error) {
        logger.warn(
          {
            repositoryId: data.repositoryId,
            query,
            error,
          },
          "Overview retrieval failed"
        )
      }
    }

    const mergedContext = contexts.join("\n\n---\n\n")
    const prompt = overviewPromptService.buildPrompt(
      mergedContext.slice(0, this.MAX_OVERVIEW_CHARS)
    )
    const response = await this.ollamaProvider.generate(prompt, {
      model: env.OLLAMA_OVERVIEW_MODEL,
      temperature: 0,
      maxTokens: 400,
      timeoutMs: 180_000, // 3 minutes
    })
    const overview = this.parseOverviewResponse(response)

    await prisma.repositoryOverview.upsert({
      where: {
        repositoryId: data.repositoryId,
      },
      update: {
        summary: overview.summary,
        architecture: overview.architecture,
        techStack: overview.techStack,
        mainModules: overview.mainModules,
        patterns: overview.patterns,
        entryPoints: overview.entryPoints,
        generatedAt: new Date(),
      },
      create: {
        repositoryId: data.repositoryId,
        summary: overview.summary,
        architecture: overview.architecture,
        techStack: overview.techStack,
        mainModules: overview.mainModules,
        patterns: overview.patterns,
        entryPoints: overview.entryPoints,
      },
    })

    telemetryService.track({
      operation: TELEMETRY_OPERATIONS.REPOSITORY_OVERVIEW,
      repositoryId: data.repositoryId,
      durationMs: timer.stop(),
      success: true,
      metadata: {
        generated: true,
      },
    })

    logger.info(
      {
        repositoryId: data.repositoryId,
      },
      "Repository overview generated successfully"
    )
  }

  private parseOverviewResponse(response: string): OverviewResult {
    try {
      /**
       * clean markdown
       */
      const cleaned = response
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim()

      /**
       * find json object
       */

      const jsonMatch = cleaned.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error("No JSON object found in the response")
      }
      const parsed = JSON.parse(jsonMatch[0])
      return {
        summary: parsed.summary ?? "",
        architecture: parsed.architecture ?? "",
        techStack: Array.isArray(parsed.techStack) ? parsed.techStack : [],
        mainModules: Array.isArray(parsed.mainModules)
          ? parsed.mainModules
          : [],
        patterns: Array.isArray(parsed.patterns) ? parsed.patterns : [],
        entryPoints: Array.isArray(parsed.entryPoints)
          ? parsed.entryPoints
          : [],
      }
    } catch (error) {
      logger.error(
        {
          response,
          error,
        },
        "Failed to parse overview response"
      )
      throw new Error("Failed to parse overview response")
    }
  }
}
