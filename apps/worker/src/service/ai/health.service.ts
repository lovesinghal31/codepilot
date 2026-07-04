import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { OllamaProvider } from "./ollama.provider.js"
import { RetrievalService } from "./retrieval.service.js"
import { healthPromptService } from "./health-prompt.service.js"
import {
  repositoryHealthResultSchema,
  type GenerateHealthDto,
  type RepositoryHealthResult,
} from "@repo/shared/schemas/health"
import { env } from "@repo/shared/config/env"
import { telemetryService } from "@repo/shared/telemetry/telemetry.service"
import { TELEMETRY_OPERATIONS } from "@repo/shared/telemetry/telemetry.constants"
import { Stopwatch } from "@repo/shared/telemetry/stopwatch"
import { repositoryOverviewRepository } from "@repo/db/repository/repository-overview.repository"

export class HealthService {
  private readonly MAX_HEALTH_CHARS = 7500
  private readonly repositoryOverviewRepository = repositoryOverviewRepository

  constructor(
    private readonly ollamaProvider = new OllamaProvider(),
    private readonly retrievalService = new RetrievalService()
  ) {}

  async generateHealth(data: GenerateHealthDto) {
    const timer = new Stopwatch()
    const overview = await this.repositoryOverviewRepository.findByRepositoryId(
      data.repositoryId
    )
    if (!overview) {
      logger.error(
        {
          repositoryId: data.repositoryId,
        },
        "Repository overview not found"
      )
      throw new Error("Repository overview not found")
    }
    const context = await this.retrievalService.retrieveContext({
      repositoryId: data.repositoryId,
      query: "architecture code quality technical debt complexity",
    })
    const prompt = healthPromptService.buildPrompt(
      overview.summary.slice(0, this.MAX_HEALTH_CHARS / 2),
      context.context.slice(0, this.MAX_HEALTH_CHARS / 2)
    )
    const response = await this.ollamaProvider.generate(prompt, {
      model: env.OLLAMA_OVERVIEW_MODEL,
      temperature: 0,
      maxTokens: 600,
      timeoutMs: 180_000,
    })
    const healthResult = this.parseHealthResponse(response)
    await prisma.repositoryHealth.upsert({
      where: {
        repositoryId: data.repositoryId,
      },
      update: {
        score: healthResult.score,
        strengths: healthResult.strengths,
        issues: healthResult.issues,
        recommendations: healthResult.recommendations,
        generatedAt: new Date(),
      },
      create: {
        repositoryId: data.repositoryId,
        score: healthResult.score,
        strengths: healthResult.strengths,
        issues: healthResult.issues,
        recommendations: healthResult.recommendations,
      },
    })
    telemetryService.track({
      operation: TELEMETRY_OPERATIONS.REPOSITORY_HEALTH,
      repositoryId: data.repositoryId,
      durationMs: timer.stop(),
      success: true,
      metadata: {
        score: healthResult.score,
        strengthsCount: healthResult.strengths.length,
        issuesCount: healthResult.issues.length,
        recommendationsCount: healthResult.recommendations.length,
      },
    })
    logger.info(
      {
        repositoryId: data.repositoryId,
      },
      "Generated repository health"
    )
  }

  private parseHealthResponse(response: string): RepositoryHealthResult {
    try {
      /**
       * remove markdown fences
       */
      const cleaned = response
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim()
      /**
       * extract JSON object
       */
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error("No JSON object found in AI response")
      }
      /**
       * validate JSON
       */
      const parsed = repositoryHealthResultSchema.parse(
        JSON.parse(jsonMatch[0])
      )

      return {
        score: Math.max(0, Math.min(100, Math.round(parsed.score))),
        strengths: parsed.strengths
          .filter((item): item is string => typeof item === "string")
          .slice(0, 10),
        issues: parsed.issues
          .filter((item): item is string => typeof item === "string")
          .slice(0, 10),
        recommendations: parsed.recommendations
          .filter((item): item is string => typeof item === "string")
          .slice(0, 10),
      }
    } catch (error) {
      logger.error(
        {
          error,
        },
        "Failed to parse health response, returning default result"
      )
      return {
        score: 0,
        strengths: [],
        issues: ["Unable to analyze repository"],
        recommendations: ["Retry repository health analysis"],
      }
    }
  }
}
