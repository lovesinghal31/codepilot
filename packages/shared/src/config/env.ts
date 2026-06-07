import "dotenv/config"
import { ApiError } from "../types/ApiError.js"

type Environment = "development" | "production"

class Env {
  private static instance: Env

  public readonly NODE_ENV: Environment
  public readonly PORT: number
  public readonly CORS_ORIGIN: string
  public readonly SALT_ROUNDS: number
  public readonly REDIS_HOST: string
  public readonly REDIS_PORT: number
  public readonly REDIS_USERNAME: string
  public readonly REDIS_PASSWORD: string
  public readonly REDIS_PREFIX: string
  public readonly ACCESS_TOKEN_SECRET: string
  public readonly REFRESH_TOKEN_SECRET: string
  public readonly DATABASE_URL: string
  public readonly RESEND_API_KEY: string
  public readonly FRONTEND_URL: string
  public readonly ENCRYPTION_SECRET: string
  public readonly GITHUB_CLIENT_ID: string
  public readonly GITHUB_CLIENT_SECRET: string
  public readonly GITHUB_CALLBACK_URL: string
  public readonly SESSION_SECRET: string
  public readonly SESSION_EXPIRES_IN: string
  public readonly COOKIE_DOMAIN: string

  private constructor() {
    this.NODE_ENV = (this.getEnv("NODE_ENV") as Environment) || "development"
    this.PORT = Number(this.getEnv("PORT"))
    this.CORS_ORIGIN = this.getEnv("CORS_ORIGIN")
    this.SALT_ROUNDS = Number(this.getEnv("SALT_ROUNDS"))
    this.REDIS_HOST = this.getEnv("REDIS_HOST")
    this.REDIS_PORT = Number(this.getEnv("REDIS_PORT"))
    this.REDIS_USERNAME = this.getEnv("REDIS_USERNAME", "")
    this.REDIS_PASSWORD = this.getEnv("REDIS_PASSWORD", "")
    this.REDIS_PREFIX = this.getEnv("REDIS_PREFIX")
    this.ACCESS_TOKEN_SECRET = this.getEnv("ACCESS_TOKEN_SECRET")
    this.REFRESH_TOKEN_SECRET = this.getEnv("REFRESH_TOKEN_SECRET")
    this.DATABASE_URL = this.getEnv("DATABASE_URL")
    this.RESEND_API_KEY = this.getEnv("RESEND_API_KEY")
    this.FRONTEND_URL = this.getEnv("FRONTEND_URL")
    this.ENCRYPTION_SECRET = this.getEnv("ENCRYPTION_SECRET")
    this.GITHUB_CLIENT_ID = this.getEnv("GITHUB_CLIENT_ID")
    this.GITHUB_CLIENT_SECRET = this.getEnv("GITHUB_CLIENT_SECRET")
    this.GITHUB_CALLBACK_URL = this.getEnv("GITHUB_CALLBACK_URL")
    this.SESSION_SECRET = this.getEnv("SESSION_SECRET")
    this.SESSION_EXPIRES_IN = this.getEnv("SESSION_EXPIRES_IN")
    this.COOKIE_DOMAIN = this.getEnv("COOKIE_DOMAIN")

    this.validate()
  }

  public static getInstance(): Env {
    if (!Env.instance) {
      Env.instance = new Env()
    }
    return Env.instance
  }

  private getEnv(key: string, defaultValue?: string): string {
    const value = process.env[key] || defaultValue

    if (!value) {
      throw new ApiError(
        500,
        `Environment variable ${key} is required but not defined.`
      )
    }

    return value
  }

  private validate() {
    if (!["development", "production"].includes(this.NODE_ENV)) {
      throw new ApiError(
        500,
        `Invalid NODE_ENV value: ${this.NODE_ENV}. Must be 'development' or 'production'.`
      )
    }

    if (isNaN(this.PORT) || this.PORT <= 0 || this.PORT > 65535) {
      throw new ApiError(
        500,
        `Invalid PORT value: ${this.PORT}. Must be a number between 1 and 65535.`
      )
    }

    if (
      isNaN(this.REDIS_PORT) ||
      this.REDIS_PORT <= 0 ||
      this.REDIS_PORT > 65535
    ) {
      throw new ApiError(
        500,
        `Invalid REDIS_PORT value: ${this.REDIS_PORT}. Must be a number between 1 and 65535.`
      )
    }

    try {
      new URL(this.FRONTEND_URL)
    } catch (error) {
      throw new ApiError(
        500,
        `Invalid FRONTEND_URL value: ${this.FRONTEND_URL}. Must be a valid URL.`
      )
    }

    try {
      new URL(this.CORS_ORIGIN)
    } catch (error) {
      throw new ApiError(
        500,
        `Invalid CORS_ORIGIN value: ${this.CORS_ORIGIN}. Must be a valid URL.`
      )
    }

    try {
      new URL(this.DATABASE_URL)
    } catch (error) {
      throw new ApiError(
        500,
        `Invalid DATABASE_URL value: ${this.DATABASE_URL}. Must be a valid URL.`
      )
    }
  }
}

export const env = Env.getInstance()
