import bcrypt from "bcrypt"
import { env } from "../config/env.js"
import { logger } from "../logger/index.js"
import { ApiError } from "../types/ApiError.js"
import { StatusCodes } from "http-status-codes"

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
        throw new ApiError(StatusCodes.BAD_REQUEST, "Value to hash cannot be empty")
      }
      return await bcrypt.hash(value, env.SALT_ROUNDS)
    } catch (error) {
      logger.error({ error, value }, "Error hashing value")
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
      logger.error({ error, plainValue, hashedValue }, "Error comparing values")
      return false
    }
  }

  public async needsRehash(hashedPassword: string): Promise<boolean> {
    try {
      const rounds = bcrypt.getRounds(hashedPassword)
      return rounds < env.SALT_ROUNDS
    } catch (error) {
      logger.error(
        { error, hashedPassword },
        "Error checking if password needs rehash"
      )
      return false
    }
  }
}

export const passwordService = PasswordService.getInstance()
