
import type {
  AuthenticationIdentity,
  AuthenticationProvider,
} from "./authentication";

export interface IdentityProviderConfiguration {
  providerName: string;
  endpoint: string;
  clientId: string;
  enabled: boolean;
  timeoutMs: number;
}

export interface ProviderAuthenticationResponse {
  authenticated: boolean;
  identity?: {
    subject: string;
    displayName: string;
    email?: string;
    role: string;
  };
}

const ALLOWED_ROLES = [
  "resident",
  "member",
  "administrator",
  "executive",
  "governance",
] as const;

export class RemoteAuthenticationProvider
  implements AuthenticationProvider
{
  constructor(
    private readonly config: IdentityProviderConfiguration
  ) {
    if (
      !config.endpoint.startsWith("https://") ||
      !config.clientId.trim() ||
      !Number.isFinite(config.timeoutMs) ||
      config.timeoutMs <= 0 ||
      !config.enabled
    ) {
      throw new Error("INVALID_IDENTITY_PROVIDER_CONFIGURATION");
    }
  }

  async authenticate(
    credentials: unknown
  ): Promise<AuthenticationIdentity | null> {
    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      this.config.timeoutMs
    );

    try {
      const response = await fetch(this.config.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Client-ID": this.config.clientId,
        },
        body: JSON.stringify(credentials),
        signal: controller.signal,
        credentials: "omit",
        redirect: "error",
      });

      if (response.status === 401) {
        return null;
      }

      if (!response.ok) {
        throw new Error("IDENTITY_PROVIDER_REQUEST_FAILED");
      }

      const result =
        (await response.json()) as ProviderAuthenticationResponse;

      if (
        result.authenticated !== true ||
        !result.identity?.subject ||
        !result.identity.displayName ||
        !ALLOWED_ROLES.includes(
          result.identity.role as (typeof ALLOWED_ROLES)[number]
        )
      ) {
        return null;
      }

      return {
        userId: result.identity.subject,
        displayName: result.identity.displayName,
        email: result.identity.email,
        role: result.identity.role as AuthenticationIdentity["role"],
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}
