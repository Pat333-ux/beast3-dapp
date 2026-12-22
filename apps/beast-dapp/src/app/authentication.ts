
import type { UserRole } from "./architecture";
import type { UserSession } from "./session";
import { createSession, validateSession } from "./session";

export interface AuthenticationIdentity {
  userId: string;
  displayName: string;
  email?: string;
  role: UserRole;
}

export interface AuthenticationProvider {
  authenticate(
    credentials: unknown
  ): Promise<AuthenticationIdentity | null>;

  revokeSession?(
    sessionId: string
  ): Promise<void>;
}

export type AuthenticationResult =
  | {
      success: true;
      session: UserSession;
    }
  | {
      success: false;
      error: AuthenticationError;
    };

export type AuthenticationError =
  | "INVALID_CREDENTIALS"
  | "AUTHENTICATION_FAILED"
  | "IDENTITY_UNAVAILABLE"
  | "SESSION_CREATION_FAILED"
  | "SESSION_EXPIRED";

export class AuthenticationService {
  private readonly sessions = new Map<string, UserSession>();

  constructor(
    private readonly provider: AuthenticationProvider
  ) {}

  async login(
    credentials: unknown
  ): Promise<AuthenticationResult> {
    try {
      const identity = await this.provider.authenticate(
        credentials
      );

      if (!identity) {
        return {
          success: false,
          error: "INVALID_CREDENTIALS",
        };
      }

      if (
        !identity.userId?.trim() ||
        !identity.displayName?.trim() ||
        !identity.role
      ) {
        return {
          success: false,
          error: "IDENTITY_UNAVAILABLE",
        };
      }

      const session = createSession({
        userId: identity.userId,
        displayName: identity.displayName,
        email: identity.email,
        role: identity.role,
      });

      this.sessions.set(identity.userId, session);

      return {
        success: true,
        session,
      };
    } catch {
      return {
        success: false,
        error: "AUTHENTICATION_FAILED",
      };
    }
  }

  getSession(userId: string): UserSession | null {
    const session = this.sessions.get(userId);

    if (!session) {
      return null;
    }

    const validation = validateSession(session);

    if (!validation.valid) {
      this.sessions.delete(userId);
      return null;
    }

    return session;
  }

  async logout(userId: string): Promise<boolean> {
    const session = this.sessions.get(userId);

    if (!session) {
      return false;
    }

    this.sessions.delete(userId);

    try {
      await this.provider.revokeSession?.(userId);
    } catch {
      // Local session is invalidated even if revocation fails.
    }

    return true;
  }

  async logoutAll(): Promise<void> {
    const userIds = [...this.sessions.keys()];

    this.sessions.clear();

    await Promise.allSettled(
      userIds.map((userId) =>
        this.provider.revokeSession?.(userId)
      )
    );
  }

  getActiveSessionCount(): number {
    for (const [userId, session] of this.sessions.entries()) {
      if (!validateSession(session).valid) {
        this.sessions.delete(userId);
      }
    }

    return this.sessions.size;
  }
}
