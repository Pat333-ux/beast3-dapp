
import type { UserSession } from "./session";

export interface SessionValidationResponse {
  valid: boolean;
  session?: UserSession;
  reason?: string;
}

export interface SessionValidationOptions {
  endpoint: string;
  timeoutMs?: number;
  fetchImplementation?: typeof fetch;
}

export type SessionValidationResult =
  | {
      valid: true;
      session: UserSession;
    }
  | {
      valid: false;
      reason: string;
    };

export function createSessionValidator(
  options: SessionValidationOptions
) {
  const timeoutMs = options.timeoutMs ?? 10_000;
  const fetcher = options.fetchImplementation ?? fetch;

  if (!options.endpoint.startsWith("https://")) {
    throw new Error(
      "Session validation endpoint must use HTTPS."
    );
  }

  return {
    async validate(
      sessionId: string
    ): Promise<SessionValidationResult> {
      if (!sessionId.trim()) {
        return {
          valid: false,
          reason: "A session identifier is required."
        };
      }

      const controller = new AbortController();
      const timeout = setTimeout(
        () => controller.abort(),
        timeoutMs
      );

      try {
        const response = await fetcher(options.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
          body: JSON.stringify({ sessionId })
        });

        if (!response.ok) {
          return {
            valid: false,
            reason: "The authentication service rejected the request."
          };
        }

        const data =
          (await response.json()) as SessionValidationResponse;

        if (!data.valid || !data.session) {
          return {
            valid: false,
            reason: data.reason ?? "The session is not valid."
          };
        }

        return {
          valid: true,
          session: data.session
        };
      } catch {
        return {
          valid: false,
          reason: "Session validation could not be completed."
        };
      } finally {
        clearTimeout(timeout);
      }
    }
  };
}
