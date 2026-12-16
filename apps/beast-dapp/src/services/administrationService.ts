
/**
 * BEAST 3.0 Executive Administration Service
 *
 * Frontend interface for authorized administrative operations.
 *
 * All permissions and administrative decisions must be
 * independently validated by the backend.
 */

export type AdministrationRole =
  | "GOVERNING_OFFICER"
  | "EXECUTIVE_ADMINISTRATOR"
  | "PLATFORM_ADMINISTRATOR"
  | "AUDITOR"
  | "AGENCY_COORDINATOR";

export type PlatformHealth =
  | "OPERATIONAL"
  | "DEGRADED"
  | "MAINTENANCE"
  | "UNAVAILABLE";

export interface AdministrationProfile {
  administratorReference: string;
  displayName: string;
  role: AdministrationRole;
  permissions: string[];
}

export interface PlatformOperationsStatus {
  health: PlatformHealth;
  activeServices: number;
  unavailableServices: number;
  lastCheckedAt: string;
}

export interface AdministrativeAction {
  actionType: string;
  targetReference: string;
  reason: string;
}

export interface AdministrationResult<T> {
  success: boolean;
  data?: T;
  message?: string;
}

class AdministrationService {
  private readonly endpoint = "/administration";

  /**
   * Retrieve the authenticated administrator's profile.
   */
  async getMyAdministrationProfile(): Promise<
    AdministrationResult<AdministrationProfile>
  > {
    return this.request<AdministrationProfile>(
      `${this.endpoint}/me`,
      "GET"
    );
  }

  /**
   * Retrieve platform operations status.
   */
  async getOperationsStatus(): Promise<
    AdministrationResult<PlatformOperationsStatus>
  > {
    return this.request<PlatformOperationsStatus>(
      `${this.endpoint}/operations/status`,
      "GET"
    );
  }

  /**
   * Retrieve the administrative dashboard summary.
   */
  async getDashboardSummary(): Promise<
    AdministrationResult<Record<string, number | string>>
  > {
    return this.request<Record<string, number | string>>(
      `${this.endpoint}/dashboard`,
      "GET"
    );
  }

  /**
   * Submit an administrative action for backend review.
   *
   * This request does not itself grant permissions or
   * guarantee that an action has been executed.
   */
  async submitAdministrativeAction(
    action: AdministrativeAction
  ): Promise<AdministrationResult<{ actionReference: string }>> {
    if (!action.actionType.trim()) {
      throw new Error("An administrative action type is required.");
    }

    if (!action.targetReference.trim()) {
      throw new Error("A target reference is required.");
    }

    if (!action.reason.trim()) {
      throw new Error("An administrative reason is required.");
    }

    if (action.reason.length > 2000) {
      throw new Error("Administrative reason is too long.");
    }

    return this.request<{ actionReference: string }>(
      `${this.endpoint}/actions`,
      "POST",
      action
    );
  }

  /**
   * Shared backend request handler.
   */
  private async request<T>(
    path: string,
    method: "GET" | "POST",
    body?: unknown
  ): Promise<AdministrationResult<T>> {
    try {
      const apiBase =
        import.meta.env.VITE_BEAST_API_URL?.replace(/\/$/, "") ?? "";

      const response = await fetch(`${apiBase}${path}`, {
        method,
        credentials: "include",
        headers: {
          Accept: "application/json",
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });

      if (!response.ok) {
        return {
          success: false,
          message: `Administration request failed: ${response.status}`,
        };
      }

      return (await response.json()) as AdministrationResult<T>;
    } catch {
      return {
        success: false,
        message: "Unable to communicate with BEAST administration services.",
      };
    }
  }
}

export const administrationService = new AdministrationService();
