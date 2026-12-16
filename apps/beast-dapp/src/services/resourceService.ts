
/**
 * BEAST 3.0 Resource Coordination Service
 *
 * Frontend interface for resident resource referrals.
 *
 * The backend must enforce agency permissions, resident consent,
 * referral eligibility, privacy requirements, and audit logging.
 */

export type ResourceCategory =
  | "HOUSING"
  | "FOOD"
  | "HEALTHCARE"
  | "TRANSPORTATION"
  | "EMPLOYMENT"
  | "UTILITIES"
  | "EDUCATION"
  | "FAMILY_SUPPORT"
  | "OTHER";

export type ReferralStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "REFERRED"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "DECLINED"
  | "CANCELLED";

export interface ResourceReferral {
  referralReference: string;
  householdReference: string;
  category: ResourceCategory;
  status: ReferralStatus;
  submittedAt?: string;
  lastUpdatedAt?: string;
}

export interface ReferralSubmission {
  householdReference: string;
  category: ResourceCategory;
  description?: string;
}

export interface ResourceServiceResult<T> {
  success: boolean;
  data?: T;
  message?: string;
}

class ResourceService {
  private readonly endpoint = "/resources";

  /**
   * Retrieve resource referrals visible to the authenticated user.
   */
  async getMyReferrals(): Promise<
    ResourceServiceResult<ResourceReferral[]>
  > {
    return this.request<ResourceReferral[]>(
      `${this.endpoint}/my-referrals`,
      "GET"
    );
  }

  /**
   * Retrieve an individual referral.
   * Backend authorization must verify access.
   */
  async getReferral(
    referralReference: string
  ): Promise<ResourceServiceResult<ResourceReferral>> {
    this.validateReference(referralReference);

    return this.request<ResourceReferral>(
      `${this.endpoint}/referrals/${encodeURIComponent(
        referralReference
      )}`,
      "GET"
    );
  }

  /**
   * Submit a resource referral request.
   */
  async submitReferral(
    referral: ReferralSubmission
  ): Promise<ResourceServiceResult<ResourceReferral>> {
    this.validateReference(referral.householdReference);

    if (!referral.category) {
      throw new Error("A resource category is required.");
    }

    if (referral.description && referral.description.length > 2000) {
      throw new Error("Referral description is too long.");
    }

    return this.request<ResourceReferral>(
      `${this.endpoint}/referrals`,
      "POST",
      referral
    );
  }

  /**
   * Request a referral status refresh.
   */
  async refreshReferralStatus(
    referralReference: string
  ): Promise<ResourceServiceResult<ResourceReferral>> {
    this.validateReference(referralReference);

    return this.request<ResourceReferral>(
      `${this.endpoint}/referrals/${encodeURIComponent(
        referralReference
      )}/status`,
      "GET"
    );
  }

  /**
   * Shared backend request handler.
   */
  private async request<T>(
    path: string,
    method: "GET" | "POST",
    body?: unknown
  ): Promise<ResourceServiceResult<T>> {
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
          message: `Resource service request failed: ${response.status}`,
        };
      }

      return (await response.json()) as ResourceServiceResult<T>;
    } catch {
      return {
        success: false,
        message: "Unable to communicate with BEAST resource services.",
      };
    }
  }

  private validateReference(reference: string): void {
    if (
      !reference ||
      reference.trim().length === 0 ||
      reference.length > 128
    ) {
      throw new Error("A valid record reference is required.");
    }
  }
}

export const resourceService = new ResourceService();
