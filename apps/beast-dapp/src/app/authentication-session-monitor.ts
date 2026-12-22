
import type { UserSession } from "./session";
import type { AuthenticationSessionManager } from "./authentication-session-manager";

export interface SessionMonitorOptions {
  manager: AuthenticationSessionManager;
  validateSession: (
    sessionId: string
  ) => Promise<{
    valid: boolean;
    session?: UserSession;
    reason?: string;
  }>;
  intervalMs?: number;
  onExpired?: () => void;
  onValidationError?: (reason: string) => void;
}

export interface AuthenticationSessionMonitor {
  start(sessionId: string): void;
  stop(): void;
  checkNow(): Promise<boolean>;
  isRunning(): boolean;
}

export function createAuthenticationSessionMonitor(
  options: SessionMonitorOptions
): AuthenticationSessionMonitor {
  const intervalMs = options.intervalMs ?? 60_000;

  let intervalId: ReturnType<typeof setInterval> | null = null;
  let activeSessionId: string | null = null;
  let checking = false;

  async function checkNow(): Promise<boolean> {
    if (!activeSessionId || checking) {
      return false;
    }

    checking = true;

    try {
      const result = await options.validateSession(activeSessionId);

      if (!result.valid || !result.session) {
        stop();
        options.manager.expireSession();
        options.onExpired?.();
        return false;
      }

      options.manager.refreshSession(result.session);
      return true;
    } catch {
      options.onValidationError?.(
        "The authentication service could not be reached."
      );

      return false;
    } finally {
      checking = false;
    }
  }

  function start(sessionId: string): void {
    stop();

    if (!sessionId.trim()) {
      throw new Error("A valid session identifier is required.");
    }

    activeSessionId = sessionId;

    void checkNow();

    intervalId = setInterval(() => {
      void checkNow();
    }, intervalMs);
  }

  function stop(): void {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }

    activeSessionId = null;
  }

  return {
    start,
    stop,
    checkNow,
    isRunning(): boolean {
      return intervalId !== null;
    }
  };
}
