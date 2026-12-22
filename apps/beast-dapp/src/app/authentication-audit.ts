
export type AuthenticationAuditEvent =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILURE"
  | "LOGOUT"
  | "SESSION_EXPIRED"
  | "SESSION_REVOKED"
  | "MFA_CHALLENGE"
  | "MFA_SUCCESS"
  | "MFA_FAILURE"
  | "ACCOUNT_LOCKED"
  | "RATE_LIMIT_TRIGGERED"
  | "PERMISSION_DENIED";

export interface AuthenticationAuditRecord {
  eventId: string;
  event: AuthenticationAuditEvent;
  userId?: string;
  sessionId?: string;
  requestId?: string;
  timestamp: string;
  source: "authentication" | "authorization" | "session";
  outcome: "success" | "failure" | "blocked";
  reasonCode?: string;
}

export interface AuthenticationAuditInput {
  event: AuthenticationAuditEvent;
  userId?: string;
  sessionId?: string;
  requestId?: string;
  source: AuthenticationAuditRecord["source"];
  outcome: AuthenticationAuditRecord["outcome"];
  reasonCode?: string;
}

export interface AuthenticationAuditStore {
  append(record: AuthenticationAuditRecord): Promise<void>;
}

export class AuthenticationAuditService {
  constructor(
    private readonly store: AuthenticationAuditStore
  ) {}

  async record(
    input: AuthenticationAuditInput
  ): Promise<AuthenticationAuditRecord> {
    const record: AuthenticationAuditRecord = {
      eventId: crypto.randomUUID(),
      event: input.event,
      userId: input.userId,
      sessionId: input.sessionId,
      requestId: input.requestId,
      timestamp: new Date().toISOString(),
      source: input.source,
      outcome: input.outcome,
      reasonCode: input.reasonCode,
    };

    await this.store.append(record);

    return record;
  }

  async recordLoginSuccess(
    userId: string,
    sessionId: string,
    requestId?: string
  ): Promise<AuthenticationAuditRecord> {
    return this.record({
      event: "LOGIN_SUCCESS",
      userId,
      sessionId,
      requestId,
      source: "authentication",
      outcome: "success",
    });
  }

  async recordLoginFailure(
    requestId?: string,
    reasonCode = "INVALID_CREDENTIALS"
  ): Promise<AuthenticationAuditRecord> {
    return this.record({
      event: "LOGIN_FAILURE",
      requestId,
      source: "authentication",
      outcome: "failure",
      reasonCode,
    });
  }

  async recordLogout(
    userId: string,
    sessionId: string
  ): Promise<AuthenticationAuditRecord> {
    return this.record({
      event: "LOGOUT",
      userId,
      sessionId,
      source: "session",
      outcome: "success",
    });
  }

  async recordPermissionDenied(
    userId: string,
    requestId: string,
    reasonCode = "PERMISSION_DENIED"
  ): Promise<AuthenticationAuditRecord> {
    return this.record({
      event: "PERMISSION_DENIED",
      userId,
      requestId,
      source: "authorization",
      outcome: "blocked",
      reasonCode,
    });
  }
}
