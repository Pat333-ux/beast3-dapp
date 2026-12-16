
/**
 * BEAST 3.0 Notification Service
 *
 * Frontend interface for retrieving and managing
 * authenticated member notifications.
 *
 * Notifications are delivered and persisted by the backend.
 * This service does not independently send email, SMS,
 * browser push notifications, or emergency alerts.
 */

export type NotificationCategory =
  | "MEMBER"
  | "LUCR"
  | "GOVERNANCE"
  | "RESOURCE"
  | "HEALTH"
  | "ADMINISTRATION"
  | "SYSTEM";

export type NotificationPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "URGENT";

export interface BeastNotification {
  notificationReference: string;
  category: NotificationCategory;
  title: string;
  message: string;
  priority: NotificationPriority;
  read: boolean;
  createdAt: string;
}

export interface NotificationResult<T> {
  success: boolean;
  data?: T;
  message?: string;
}

class NotificationService {
  private readonly endpoint = "/notifications";

  /**
   * Retrieve notifications for the authenticated member.
   */
  async getNotifications(): Promise<
    NotificationResult<BeastNotification[]>
  > {
    return this.request<BeastNotification[]>(
      this.endpoint,
      "GET"
    );
  }

  /**
   * Retrieve unread notifications.
   */
  async getUnreadNotifications(): Promise<
    NotificationResult<BeastNotification[]>
  > {
    return this.request<BeastNotification[]>(
      `${this.endpoint}/unread`,
      "GET"
    );
  }

  /**
   * Mark a notification as read.
   */
  async markAsRead(
    notificationReference: string
  ): Promise<NotificationResult<{ updated: boolean }>> {
    this.validateReference(notificationReference);

    return this.request<{ updated: boolean }>(
      `${this.endpoint}/${encodeURIComponent(
        notificationReference
      )}/read`,
      "PATCH"
    );
  }

  /**
   * Mark all notifications as read.
   */
  async markAllAsRead(): Promise<
    NotificationResult<{ updatedCount: number }>
  > {
    return this.request<{ updatedCount: number }>(
      `${this.endpoint}/read-all`,
      "PATCH"
    );
  }

  /**
   * Shared backend request handler.
   */
  private async request<T>(
    path: string,
    method: "GET" | "PATCH"
  ): Promise<NotificationResult<T>> {
    try {
      const apiBase =
        import.meta.env.VITE_BEAST_API_URL?.replace(/\/$/, "") ?? "";

      const response = await fetch(`${apiBase}${path}`, {
        method,
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        return {
          success: false,
          message: `Notification request failed: ${response.status}`,
        };
      }

      return (await response.json()) as NotificationResult<T>;
    } catch {
      return {
        success: false,
        message: "Unable to communicate with BEAST notification services.",
      };
    }
  }

  private validateReference(reference: string): void {
    if (
      !reference ||
      reference.trim().length === 0 ||
      reference.length > 128
    ) {
      throw new Error("A valid notification reference is required.");
    }
  }
}

export const notificationService = new NotificationService();
