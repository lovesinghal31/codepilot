import { CryptoService } from "@repo/shared/lib/crypto"
import { Cache } from "@repo/shared/lib/cache"
import { OAUTH_STATE_TTL } from "@/modules/auth/auth.constants.js"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"
import { cacheKeys } from "@repo/shared/utils/cache-keys"

export class OauthStateService {
  private readonly cryptoService: CryptoService
  private readonly cache: Cache
  private readonly getStateKey = cacheKeys.oauthState

  constructor() {
    this.cryptoService = CryptoService.getInstance()
    this.cache = Cache.getInstance()
  }

  public async createState(): Promise<string> {
    const state = this.cryptoService.generateToken(32)
    await this.cache.set<string>(
      this.getStateKey(state),
      "valid",
      OAUTH_STATE_TTL
    )
    return state
  }

  public async validateState(state: string): Promise<void> {
    const key = this.getStateKey(state)
    const exists = await this.cache.exists(key)
    if (!exists) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid or expired OAuth state")
    }
    /**
     * One-time use
     * Prevent replay attack
     */
    await this.cache.delete(key)
  }
}
