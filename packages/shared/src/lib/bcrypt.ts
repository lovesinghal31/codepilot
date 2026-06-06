import bcrypt from "bcrypt"
import { env } from "../config/env.js"
import { logger } from "../logger/index.js"
import { ApiError } from "../types/ApiError.js"

export class PasswordService {
  private static instance: PasswordService

  private constructor() {}

  public static getInstance(): PasswordService {
    if (!PasswordService.instance) {
      PasswordService.instance = new PasswordService()
    }
    return PasswordService.instance
  }

  public async hash(value: string): Promise<string> {
    try {
      if (!value?.trim()) {
        throw new ApiError(400, "Value to hash cannot be empty")
      }
      return await bcrypt.hash(value, env.SALT_ROUNDS)
    } catch (error) {
      logger.error(
        `Error hashing value: ${error instanceof Error ? error.message : String(error)}`
      )
      throw error
    }
  }

  public async compare(
    plainValue: string,
    hashedValue: string
  ): Promise<boolean> {
    try {
      if (!plainValue || !hashedValue) {
        return false
      }
      return await bcrypt.compare(plainValue, hashedValue)
    } catch (error) {
      logger.error(
        `Error comparing values: ${error instanceof Error ? error.message : String(error)}`
      )
      return false
    }
  }

  public async needsRehash(hashedPassword: string): Promise<boolean> {
    try {
      const rounds = bcrypt.getRounds(hashedPassword)
      return rounds < env.SALT_ROUNDS
    } catch (error) {
      logger.error(
        `Error checking if password needs rehash: ${error instanceof Error ? error.message : String(error)}`
      )
      return false
    }
  }
}

export const passwordService = PasswordService.getInstance()
