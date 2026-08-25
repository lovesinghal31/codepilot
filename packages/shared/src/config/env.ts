import "dotenv/config"
import { ApiError } from "../types/ApiError.js"
import { StatusCodes } from "http-status-codes"

type Environment = "development" | "production"

type EnvOptions = {
  defaultValue?: string
  validate?: (value: string) => boolean
  errorMessage?: string
}

type NumberOptions = {
  defaultValue?: number
  min?: number
  max?: number
}

class Env {
  private static instance: Env
  private constructor() {}

  public static getInstance(): Env {
    if (!Env.instance) {
      Env.instance = new Env()
    }
    return Env.instance
  }

  private getEnv(key: string, options?: EnvOptions): string {
    const value = process.env[key] ?? options?.defaultValue
    if (value === undefined) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        `Environment variable "${key}" is required but not defined.`
      )
    }
    if (options?.validate && !options.validate(value)) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        options.errorMessage ?? `Invalid environment variable "${key}".`
      )
    }
    return value
  }

  private getNumber(key: string, options?: NumberOptions): number {
    const envOptions: EnvOptions | undefined =
      options?.defaultValue !== undefined
        ? {
            defaultValue: options.defaultValue.toString(),
          }
        : undefined
    const value = Number(this.getEnv(key, envOptions))
    if (Number.isNaN(value)) {
      throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, `"${key}" must be a valid number.`)
    }
    if (options?.min !== undefined && value < options.min) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        `"${key}" must be greater than or equal to ${options.min}.`
      )
    }
    if (options?.max !== undefined && value > options.max) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        `"${key}" must be less than or equal to ${options.max}.`
      )
    }
    return value
  }

  private getUrl(key: string): string {
    return this.getEnv(key, {
      validate: (value) => {
        try {
          new URL(value)
          return true
        } catch {
          return false
        }
      },
      errorMessage: `"${key}" must be a valid URL.`,
    })
  }

  get NODE_ENV(): Environment {
    return this.getEnv("NODE_ENV", {
      defaultValue: "development",
      validate: (value) => value === "development" || value === "production",
      errorMessage: 'NODE_ENV must be "development" or "production".',
    }) as Environment
  }

  get PORT(): number {
    return this.getNumber("PORT", {
      min: 1,
      max: 65535,
    })
  }

  get APP_VERSION(): string {
    return this.getEnv("APP_VERSION", {
      defaultValue: "1.0.0",
    })
  }

  get FRONTEND_URL(): string {
    return this.getUrl("FRONTEND_URL")
  }

  get CORS_ORIGIN(): string {
    return this.getUrl("CORS_ORIGIN")
  }

  get DATABASE_URL(): string {
    return this.getEnv("DATABASE_URL")
  }

  get GITHUB_CALLBACK_URL(): string {
    return this.getUrl("GITHUB_CALLBACK_URL")
  }

  get ACCESS_TOKEN_SECRET(): string {
    return this.getEnv("ACCESS_TOKEN_SECRET")
  }

  get REFRESH_TOKEN_SECRET(): string {
    return this.getEnv("REFRESH_TOKEN_SECRET")
  }

  get ENCRYPTION_SECRET(): string {
    return this.getEnv("ENCRYPTION_SECRET")
  }

  get SESSION_SECRET(): string {
    return this.getEnv("SESSION_SECRET")
  }

  get SESSION_EXPIRES_IN(): string {
    return this.getEnv("SESSION_EXPIRES_IN")
  }

  get SALT_ROUNDS(): number {
    return this.getNumber("SALT_ROUNDS", {
      min: 10,
      max: 15,
    })
  }

  get REDIS_HOST(): string {
    return this.getEnv("REDIS_HOST")
  }

  get REDIS_PORT(): number {
    return this.getNumber("REDIS_PORT", {
      min: 1,
      max: 65535,
    })
  }

  get REDIS_USERNAME(): string {
    return this.getEnv("REDIS_USERNAME", {
      defaultValue: "",
    })
  }

  get REDIS_PASSWORD(): string {
    return this.getEnv("REDIS_PASSWORD", {
      defaultValue: "",
    })
  }

  get REDIS_PREFIX(): string {
    return this.getEnv("REDIS_PREFIX")
  }

  get GITHUB_APP_ID(): string {
    return this.getEnv("GITHUB_APP_ID")
  }

  get GITHUB_CLIENT_ID(): string {
    return this.getEnv("GITHUB_CLIENT_ID")
  }

  get GITHUB_CLIENT_SECRET(): string {
    return this.getEnv("GITHUB_CLIENT_SECRET")
  }

  get GITHUB_PRIVATE_KEY(): string {
    return this.getEnv("GITHUB_PRIVATE_KEY")
  }

  get GITHUB_WEBHOOK_SECRET(): string {
    return this.getEnv("GITHUB_WEBHOOK_SECRET")
  }

  get RESEND_API_KEY(): string {
    return this.getEnv("RESEND_API_KEY")
  }

  get COOKIE_DOMAIN(): string {
    return this.getEnv("COOKIE_DOMAIN")
  }

  get LOG_LEVEL(): string {
    return this.getEnv("LOG_LEVEL", {
      defaultValue: this.isProduction() ? "info" : "debug",
    })
  }

  get SERVICE_NAME(): string {
    return this.getEnv("SERVICE_NAME", {
      defaultValue: "codepilot",
    })
  }

  get OLLAMA_URL(): string {
    return this.getUrl("OLLAMA_URL")
  }

  get OLLAMA_RETRY_DELAY(): number {
    return this.getNumber("OLLAMA_RETRY_DELAY", {
      defaultValue: 1000,
      min: 100,
    })
  }

  get OLLAMA_TIMEOUT(): number {
    return this.getNumber("OLLAMA_TIMEOUT", {
      defaultValue: 30000,
      min: 1000,
    })
  }

  get OLLAMA_EMBED_MODEL(): string {
    return this.getEnv("OLLAMA_EMBED_MODEL", {
      defaultValue: "nomic-embed-text",
    })
  }

  get OLLAMA_CHAT_MODEL(): string {
    return this.getEnv("OLLAMA_CHAT_MODEL", {
      defaultValue: "qwen2.5-coder:3b",
    })
  }

  get OLLAMA_OVERVIEW_MODEL(): string {
    return this.getEnv("OLLAMA_OVERVIEW_MODEL", {
      defaultValue: "qwen2.5:7b",
    })
  }

  get OLLAMA_MAX_RETRIES(): number {
    return this.getNumber("OLLAMA_MAX_RETRIES", {
      defaultValue: 3,
      min: 0,
    })
  }

  get OLLAMA_KEEP_ALIVE(): string {
    return this.getEnv("OLLAMA_KEEP_ALIVE")
  }

  get OLLAMA_EMBED_BATCH_SIZE(): number {
    return this.getNumber("OLLAMA_EMBED_BATCH_SIZE", {
      defaultValue: 32,
      min: 1,
      max: 128,
    })
  }

  public validateRequired(): void {
    void this.NODE_ENV
    void this.PORT
    void this.APP_VERSION
    void this.DATABASE_URL
    void this.OLLAMA_URL
    void this.OLLAMA_TIMEOUT
    void this.OLLAMA_EMBED_MODEL
    void this.OLLAMA_CHAT_MODEL
    void this.OLLAMA_OVERVIEW_MODEL
    void this.LOG_LEVEL
    void this.SERVICE_NAME
  }

  public isProduction(): boolean {
    return this.NODE_ENV === "production"
  }

  public isDevelopment(): boolean {
    return this.NODE_ENV === "development"
  }
}

export const env = Env.getInstance()
