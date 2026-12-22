import type {
  NotificationWorkerPermission,
  NotificationWorkerPrincipal,
  NotificationWorkerAccessDecision,
} from "./api-query-cache-alert-notification-worker-access";

export type NotificationWorkerAuditAction =
  | "notification.read"
  | "notification.process"
  | "notification.manage"
  | "notification.export"
  | "notification.access_denied";

export interface NotificationWorkerAuditEvent {
  eventId: string;
  subjectId: string;
  action: NotificationWorkerAuditAction;
  permission: NotificationWorkerPermission;
  allowed: boolean;
  reason?: string;
  occurredAt: string;
  correlationId?: string;
}

export interface NotificationWorkerAuditSink {
  write(event: NotificationWorkerAuditEvent): Promise<void>;
}

export class CacheAlertNotificationWorkerAudit {
  constructor(
    private readonly sink: NotificationWorkerAuditSink
  ) {}

  async recordAccess(
    principal: NotificationWorkerPrincipal,
    decision: NotificationWorkerAccessDecision,
    correlationId?: string
  ): Promise<NotificationWorkerAuditEvent> {
    const event: NotificationWorkerAuditEvent = {
      eventId: this.createEventId(),
      subjectId: principal.subjectId,
      action: decision.allowed
        ? this.mapAction(decision.permission)
        : "notification.access_denied",
      permission: decision.permission,
      allowed: decision.allowed,
      ...(decision.reason
        ? { reason: decision.reason }
        : {}),
      occurredAt: new Date().toISOString(),
      ...(correlationId
        ? { correlationId }
        : {}),
    };

    await this.sink.write(event);

    return { ...event };
  }

  private mapAction(
    permission: NotificationWorkerPermission
  ): NotificationWorkerAuditAction {
    const actions: Record<
      NotificationWorkerPermission,
      NotificationWorkerAuditAction
    > = {
      "notification:read": "notification.read",
      "notification:process": "notification.process",
      "notification:manage": "notification.manage",
      "notification:export": "notification.export",
    };

    return actions[permission];
  }

  private createEventId(): string {
    return globalThis.crypto.randomUUID();
  }
}
