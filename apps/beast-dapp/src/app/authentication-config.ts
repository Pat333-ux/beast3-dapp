
import type { IdentityProviderConfiguration } from "./authentication-provider";

export interface AuthenticationSecurityConfig {
  requireHttps: boolean;
  requireMfa: boolean;
  allowRegistration: boolean;
  allowPasswordAuthentication: boolean;
  sessionDurationMs: number;
  maxFailedAttempts: number;
  lockoutDurationMs: number;
  requestTimeoutMs: number;
}

export interface AuthenticationEnvironmentConfig {
  environment: "development" | "staging" | "production";
  provider: IdentityProviderConfiguration;
  security: AuthenticationSecurityConfig;
}

const MAX_SESSION_DURATION = 8 * 60 * 60 * 1000;

function readBoolean(
  value: string | undefined,
  fallback: boolean
): boolean {
  if (value === undefined) return fallback;

  return value.toLowerCase() === "true";
}

function readPositiveInteger(
  value: string | undefined,
  fallback: number,
  maximum: number
): number {
  if (value === undefined) return fallback;

  const parsed = Number(value);

  if (
    !Number.isSafeInteger(parsed) ||
    parsed <= 0 ||
    parsed > maximum
  ) {
    throw new Error("INVALID_AUTHENTICATION_CONFIGURATION");
  }

  return parsed;
}

export function createAuthenticationConfig(
  environment: Record<string, string | undefined>
): AuthenticationEnvironmentConfig {
  const deployment =
    environment.APP_ENV ?? "development";

  if (
    deployment !== "development" &&
    deployment !== "staging" &&
    deployment !== "production"
  ) {
    throw new Error("INVALID_APPLICATION_ENVIRONMENT");
  }

  const production = deployment === "production";

  const endpoint =
    environment.IDENTITY_PROVIDER_URL ?? "";

  const clientId =
    environment.IDENTITY_PROVIDER_CLIENT_ID ?? "";

  if (
    production &&
    !endpoint.startsWith("https://")
  ) {
    throw new Error("PRODUCTION_REQUIRES_HTTPS");
  }

  if (
    production &&
    (!endpoint || !clientId)
  ) {
    throw new Error("IDENTITY_PROVIDER_CONFIGURATION_REQUIRED");
  }

  const provider: IdentityProviderConfiguration = {
    providerName:
      environment.IDENTITY_PROVIDER_NAME ?? "BEAST Identity",
    endpoint,
    clientId,
    enabled: readBoolean(
      environment.IDENTITY_PROVIDER_ENABLED,
      production
    ),
    timeoutMs: readPositiveInteger(
      environment.IDENTITY_PROVIDER_TIMEOUT_MS,
      10000,
      30000
    ),
  };

  const security: AuthenticationSecurityConfig = {
    requireHttps: production,
    requireMfa: readBoolean(
      environment.AUTH_REQUIRE_MFA,
      production
    ),
    allowRegistration: readBoolean(
      environment.AUTH_ALLOW_REGISTRATION,
      false
    ),
    allowPasswordAuthentication: readBoolean(
      environment.AUTH_ALLOW_PASSWORD,
      false
    ),
    sessionDurationMs: readPositiveInteger(
      environment.AUTH_SESSION_DURATION_MS,
      60 * 60 * 1000,
      MAX_SESSION_DURATION
    ),
    maxFailedAttempts: readPositiveInteger(
      environment.AUTH_MAX_FAILED_ATTEMPTS,
      5,
      20
    ),
    lockoutDurationMs: readPositiveInteger(
      environment.AUTH_LOCKOUT_DURATION_MS,
      15 * 60 * 1000,
      60 * 60 * 1000
    ),
    requestTimeoutMs: readPositiveInteger(
      environment.AUTH_REQUEST_TIMEOUT_MS,
      10000,
      30000
    ),
  };

  return {
    environment: deployment,
    provider,
    security,
  };
}
