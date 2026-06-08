import { redis } from "../config/redis.js"
import { logger } from "../logger/index.js"
import { env } from "../config/env.js"

export class Cache {
  private static instance: Cache
  private readonly redis = redis.duplicate()

  private constructor() {}

  public static getInstance(): Cache {
    if (!Cache.instance) {
      Cache.instance = new Cache()
    }
    return Cache.instance
  }

  private buildKey(key: string): string {
    return `${env.REDIS_PREFIX}:${key}`
  }

  public async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(this.buildKey(key))
      if (!value) {
        return null
      }
      return JSON.parse(value) as T
    } catch (error) {
      logger.error({ error, key }, "Cache GET failed")
      return null
    }
  }

  public async set<T>(
    key: string,
    data: T,
    ttlSeconds?: number
  ): Promise<void> {
    try {
      const serializedData = JSON.stringify(data)
      const cacheKey = this.buildKey(key)
      if (ttlSeconds !== undefined) {
        await this.redis.set(cacheKey, serializedData, "EX", ttlSeconds)
      } else {
        await this.redis.set(cacheKey, serializedData)
      }
    } catch (error) {
      logger.error({ error, key }, "Cache SET failed")
    }
  }

  public async delete(...keys: string[]): Promise<void> {
    try {
      if (keys.length === 0) {
        return
      }
      const prefixedKeys = keys.map((key) => this.buildKey(key))
      await this.redis.del(...prefixedKeys)
    } catch (error) {
      logger.error({ error, keys }, "Cache DELETE failed")
    }
  }

  public async exists(key: string): Promise<boolean> {
    try {
      const exists = await this.redis.exists(this.buildKey(key))
      return exists === 1
    } catch (error) {
      logger.error({ error, key }, "Cache EXISTS failed")
      return false
    }
  }

  public async ttl(key: string): Promise<number> {
    try {
      return await this.redis.ttl(this.buildKey(key))
    } catch (error) {
      logger.error({ error, key }, "Cache TTL failed")
      return -2 // -2 indicates the key does not exist
    }
  }

  public async expire(key: string, ttlSeconds: number): Promise<boolean> {
    try {
      const result = await this.redis.expire(this.buildKey(key), ttlSeconds)
      return result === 1
    } catch (error) {
      logger.error({ error, key }, "Cache EXPIRE failed")
      return false
    }
  }

  public async remember<T>(
    key: string,
    callback: () => Promise<T>,
    ttlSeconds?: number
  ): Promise<T> {
    try {
      const cached = await this.get<T>(key)
      if (cached !== null) {
        return cached
      }
      const freshData = await callback()
      await this.set(key, freshData, ttlSeconds)
      return freshData
    } catch (error) {
      logger.error({ error, key }, "Cache REMEMBER failed")
      throw error
    }
  }

  public async disconnect(): Promise<void> {
    try {
      if (this.redis.status !== "end") {
        await this.redis.quit()
        logger.info("Cache disconnected successfully")
      }
    } catch (error) {
      logger.error({ error }, "Cache DISCONNECT failed")
    }
  }
}
