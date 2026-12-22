
import type { UserRole } from "./architecture";

export interface UserSession {
  userId: string;
  email?: string;
  displayName: string;
  role: UserRole;
  authenticated: boolean;
  issuedAt: number;
  expiresAt: number;
  walletAddress?: string;
}

export type SessionStatus =
  | "ACTIVE"
  | "EXPIRED"
  | "UNAUTHENTICATED"
  | "INVALID";

export interface SessionValidation {
  valid: boolean;
  status: SessionStatus;
  session?: UserSession;
}

const MAX_SESSION_DURATION = 8 * 60 * 60 * 1000;

export function createSession(
  input: Omit<
    UserSession,
    "authenticated" | "issuedAt" | "expiresAt"
  >,
  duration = MAX_SESSION_DURATION
): UserSession {
  const now = Date.now();

  if (!Number.isFinite(duration) ||
      duration <= 0 ||
      duration > MAX_SESSION_DURATION) {
    throw new Error("INVALID_SESSION_DURATION");
  }

  if (!input.userId.trim() || !input.displayName.trim()) {
    throw new Error("INVALID_SESSION_IDENTITY");
  }

  return {
    ...input,
    authenticated: true,
    issuedAt: now,
    expiresAt: now + duration,
  };
}

export function validateSession(
  session?: UserSession | null
): SessionValidation {
  if (!session) {
    return {
      valid: false,
      status: "UNAUTHENTICATED",
    };
  }

  if (
    !session.userId ||
    !session.displayName ||
    !Number.isFinite(session.issuedAt) ||
    !Number.isFinite(session.expiresAt) ||
    session.authenticated !== true
  ) {
    return {
      valid: false,
      status: "INVALID",
    };
  }

  const now = Date.now();

  if (
    session.expiresAt <= now ||
    session.expiresAt <= session.issuedAt ||
    session.expiresAt - session.issuedAt >
      MAX_SESSION_DURATION
  ) {
    return {
      valid: false,
      status: "EXPIRED",
    };
  }

  return {
    valid: true,
    status: "ACTIVE",
    session,
  };
}

export function isSessionRole(
  session: UserSession,
  allowedRoles: readonly UserRole[]
): boolean {
  const validation = validateSession(session);

  if (!validation.valid) {
    return false;
  }

  return allowedRoles.includes(session.role);
}

export function getSessionRemainingTime(
  session: UserSession
): number {
  if (!validateSession(session).valid) {
    return 0;
  }

  return Math.max(0, session.expiresAt - Date.now());
}

export function sanitizeSession(
  session: UserSession
): Omit<UserSession, "email" | "walletAddress"> {
  const {
    email,
    walletAddress,
    ...safeSession
  } = session;

  return safeSession;
}
