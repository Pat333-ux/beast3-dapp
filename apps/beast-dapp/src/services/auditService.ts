
/**
 * BEAST 3.0 Audit Service
 *
 * Sends audit events to the authenticated BEAST backend.
 *
 * The backend is responsible for:
 * - Authentication and authorization
 * - Server-side timestamps
 * - Event validation
 * - Immutable or tamper-evident audit persistence
 * - Retention and access policies
 *
 * The browser must never be treated as the authoritative
 * source of audit records.
 */

export type AuditEventCategory =
  | "MEMBER"
  | "WALLET"
  | "LUCR"
  | "GOVERNANCE"
  | "RESOURCE"
  | "ADMINISTRATION"
  | "SECURITY"
  | "SYSTEM";

export type AuditSeverity =
  | "INFO"
  | "WARNING"
  | "CRITICAL";

export interface AuditEventInput {
  category: AuditEventCategory;
  action: string;
  severity: AuditSeverity;
  reference?: string;
  details?: Record<string, string | number | boolean | null>;
}

export interface AuditSubmissionResult {
  success: boolean;
  eventId?: string;
  message?: string;
}

class AuditService {
  private readonly endpoint = "/audit/events";

  /**
   * Submit an audit event to the BEAST backend.
   */
  async recordEvent(
    event: AuditEventInput
  ): Promise<AuditSubmissionResult> {
    this.validateEvent(event);

    try {
      const response = await fetch(
        `${this.getApiBaseUrl()}${this.endpoint}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(event),
        }
      );

      if (!response.ok) {
        return {
          success: false,
          message: `Audit submission failed: ${response.status}`,
        };
      }

      const result =
        (await response.json()) as AuditSubmissionResult;

      return result;
    } catch {
      return {
        success: false,
        message: "Unable to submit audit event.",
      };
    }
  }

  /**
   * Validate basic event structure before submission.
   */
  private validateEvent(event: AuditEventInput): void {
    if (!event.category || !event.action || !event.severity) {
      throw new Error(
        "Audit category, action, and severity are required."
      );
    }

    if (event.action.length > 120) {
      throw new Error("Audit action exceeds the allowed length.");
    }

    if (event.reference && event.reference.length > 128) {
      throw new Error("Audit reference exceeds the allowed length.");
    }

    if (event.details) {
      const serialized = JSON.stringify(event.details);

      if (serialized.length > 4000) {
        throw new Error("Audit details exceed the allowed size.");
      }
    }
  }

  /**
   * Resolve the configured backend API URL.
   */
  private getApiBaseUrl(): string {
    return (
      import.meta.env.VITE_BEAST_API_URL?.replace(/\/$/, "") ?? ""
    );
  }
}

export const auditService = new AuditService();
