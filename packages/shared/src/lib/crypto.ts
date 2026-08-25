import * as crypto from "node:crypto"
import { logger } from "../logger/index.js"
import { env } from "../config/env.js"
import { ApiError } from "../types/ApiError.js"
import { StatusCodes } from "http-status-codes"

export class CryptoService {
  private static instance: CryptoService
  private readonly algorithm = "aes-256-gcm"
  private readonly secretKey = Buffer.from(env.ENCRYPTION_SECRET, "hex")

  private constructor() {}

  public static getInstance(): CryptoService {
    if (!CryptoService.instance) {
      CryptoService.instance = new CryptoService()
    }

    return CryptoService.instance
  }

  public generateToken(length = 32): string {
    try {
      return crypto.randomBytes(length).toString("hex")
    } catch (error) {
      logger.error({ error, length }, "Token generation failed")
      throw error
    }
  }

  public generateNumericOtp(length = 6): string {
    try {
      const min = Math.pow(10, length - 1)
      const max = Math.pow(10, length) - 1
      return crypto.randomInt(min, max + 1).toString()
    } catch (error) {
      logger.error({ error, length }, "Numeric OTP generation failed")
      throw error
    }
  }

  public hash(value: string): string {
    try {
      return crypto.createHash("sha256").update(value).digest("hex")
    } catch (error) {
      logger.error({ error, value }, "Hash generation failed")
      throw error
    }
  }

  public verifyHash(plainValue: string, hashedValue: string): boolean {
    try {
      const hashedInput = this.hash(plainValue)
      return this.secureCompare(hashedInput, hashedValue)
    } catch (error) {
      logger.error(
        { error, plainValue, hashedValue },
        "Hash verification failed"
      )
      return false
    }
  }

  public generateUUID(): string {
    try {
      return crypto.randomUUID()
    } catch (error) {
      logger.error({ error }, "UUID generation failed")
      throw error
    }
  }

  public secureCompare(valueA: string, valueB: string): boolean {
    try {
      const bufferA = Buffer.from(valueA)
      const bufferB = Buffer.from(valueB)
      if (bufferA.length !== bufferB.length) {
        return false
      }
      return crypto.timingSafeEqual(bufferA, bufferB)
    } catch (error) {
      logger.error({ error, valueA, valueB }, "Secure comparison failed")
      return false
    }
  }

  public encrypt(value: string): string {
    try {
      const iv = crypto.randomBytes(16)
      const cipher = crypto.createCipheriv(this.algorithm, this.secretKey, iv)
      const encrypted = Buffer.concat([
        cipher.update(value, "utf8"),
        cipher.final(),
      ])
      const authTag = cipher.getAuthTag()
      return [
        iv.toString("hex"),
        authTag.toString("hex"),
        encrypted.toString("hex"),
      ].join(":")
    } catch (error) {
      logger.error({ error, value }, "Encryption failed")
      throw error
    }
  }

  public decrypt(encryptedValue: string): string {
    try {
      const parts = encryptedValue.split(":")
      if (parts.length !== 3) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid encrypted value format")
      }
      const [ivHex, authTagHex, encryptedHex] = parts as [
        string,
        string,
        string,
      ]
      const decipher = crypto.createDecipheriv(
        this.algorithm,
        this.secretKey,
        Buffer.from(ivHex, "hex")
      )
      decipher.setAuthTag(Buffer.from(authTagHex, "hex"))
      const decrypted = Buffer.concat([
        decipher.update(Buffer.from(encryptedHex, "hex")),
        decipher.final(),
      ])
      return decrypted.toString("utf8")
    } catch (error) {
      logger.error({ error, encryptedValue }, "Decryption failed")
      throw error
    }
  }

  public generateRandomInt(min: number, max: number): number {
    try {
      return crypto.randomInt(min, max)
    } catch (error) {
      logger.error({ error, min, max }, "Random integer generation failed")
      throw error
    }
  }
}

export const cryptoService = CryptoService.getInstance()
