
export interface RateLimitConfiguration {
  maxAttempts: number;
  windowMs: number;
  lockoutMs: number;
}

export interface RateLimitState {
  attempts: number;
  windowStartedAt: number;
  lockedUntil: number | null;
}

export interface RateLimitResult {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterMs: number;
  reason?: "RATE_LIMITED" | "ACCOUNT_LOCKED";
}

export class AuthenticationRateLimiter {
  private readonly attempts = new Map<string, RateLimitState>();

  constructor(
    private readonly config: RateLimitConfiguration
  ) {
    if (
      !Number.isSafeInteger(config.maxAttempts) ||
      config.maxAttempts <= 0 ||
      !Number.isFinite(config.windowMs) ||
      config.windowMs <= 0 ||
      !Number.isFinite(config.lockoutMs) ||
      config.lockoutMs <= 0
    ) {
      throw new Error("INVALID_RATE_LIMIT_CONFIGURATION");
    }
  }

  check(key: string): RateLimitResult {
    if (!key.trim()) {
      throw new Error("INVALID_RATE_LIMIT_KEY");
    }

    const now = Date.now();
    let state = this.attempts.get(key);

    if (state?.lockedUntil && state.lockedUntil > now) {
      return {
        allowed: false,
        remainingAttempts: 0,
        retryAfterMs: state.lockedUntil - now,
        reason: "ACCOUNT_LOCKED",
      };
    }

    if (!state || now - state.windowStartedAt >= this.config.windowMs) {
      state = {
        attempts: 0,
        windowStartedAt: now,
        lockedUntil: null,
      };

      this.attempts.set(key, state);
    }

    if (state.lockedUntil && state.lockedUntil <= now) {
      state.attempts = 0;
      state.windowStartedAt = now;
      state.lockedUntil = null;
    }

    if (state.attempts >= this.config.maxAttempts) {
      state.lockedUntil = now + this.config.lockoutMs;

      return {
        allowed: false,
        remainingAttempts: 0,
        retryAfterMs: this.config.lockoutMs,
        reason: "RATE_LIMITED",
      };
    }

    return {
      allowed: true,
      remainingAttempts: this.config.maxAttempts - state.attempts,
      retryAfterMs: 0,
    };
  }

  recordFailure(key: string): RateLimitResult {
    const result = this.check(key);

    if (!result.allowed) {
      return result;
    }

    const state = this.attempts.get(key)!;
    state.attempts += 1;

    if (state.attempts >= this.config.maxAttempts) {
      state.lockedUntil = Date.now() + this.config.lockoutMs;

      return {
        allowed: false,
        remainingAttempts: 0,
        retryAfterMs: this.config.lockoutMs,
        reason: "ACCOUNT_LOCKED",
      };
    }

    return {
      allowed: true,
      remainingAttempts: this.config.maxAttempts - state.attempts,
      retryAfterMs: 0,
    };
  }

  recordSuccess(key: string): void {
    this.attempts.delete(key);
  }

  clear(key: string): void {
    this.attempts.delete(key);
  }

  cleanup(): number {
    const now = Date.now();
    let removed = 0;

    for (const [key, state] of this.attempts.entries()) {
      const expiredWindow =
        now - state.windowStartedAt >= this.config.windowMs;

      const expiredLockout =
        state.lockedUntil !== null && state.lockedUntil <= now;

      if (expiredWindow && (!state.lockedUntil || expiredLockout)) {
        this.attempts.delete(key);
        removed += 1;
      }
    }

    return removed;
  }

  getTrackedKeyCount(): number {
    return this.attempts.size;
  }
}
