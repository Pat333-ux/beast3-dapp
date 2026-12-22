export type NotificationWorkerPermission =
  | "notification:read"
  | "notification:process"
  | "notification:manage"
  | "notification:export";

export interface NotificationWorkerPrincipal {
  subjectId: string;
  authenticated: boolean;
  permissions: NotificationWorkerPermission[];
  roles: string[];
}

export interface NotificationWorkerAccessDecision {
  allowed: boolean;
  subjectId: string;
  permission: NotificationWorkerPermission;
  reason?: string;
}

export class CacheAlertNotificationWorkerAccess {
  authorize(
    principal: NotificationWorkerPrincipal,
    permission: NotificationWorkerPermission
  ): NotificationWorkerAccessDecision {
    if (!principal.subjectId.trim()) {
      return this.deny(
        principal.subjectId,
        permission,
        "A valid principal identifier is required."
      );
    }

    if (!principal.authenticated) {
      return this.deny(
        principal.subjectId,
        permission,
        "Authentication is required."
      );
    }

    if (!principal.permissions.includes(permission)) {
      return this.deny(
        principal.subjectId,
        permission,
        "The principal does not have the required permission."
      );
    }

    return {
      allowed: true,
      subjectId: principal.subjectId,
      permission,
    };
  }

  private deny(
    subjectId: string,
    permission: NotificationWorkerPermission,
    reason: string
  ): NotificationWorkerAccessDecision {
    return {
      allowed: false,
      subjectId,
      permission,
      reason,
    };
  }
}
