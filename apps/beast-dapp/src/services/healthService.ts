
/**
 * BEAST 3.0 Health and Wellbeing Service
 *
 * Frontend interface for healthcare access and wellbeing
 * resource coordination.
 *
 * This is NOT an electronic health record system.
 * Do not store diagnoses, clinical notes, medications,
 * medical records, or other protected health information here.
 *
 * All sensitive data processing must occur through properly
 * secured and authorized backend services.
 */

export type HealthResourceCategory =
  | "PRIMARY_CARE"
  | "DENTAL"
  | "MENTAL_WELLBEING"
  | "SPECIALTY_CARE"
  | "PREVENTIVE_CARE"
  | "HEALTH_COVERAGE"
  | "COMMUNITY_WELLBEING"
  | "OTHER";

export type HealthReferralStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "REFERRED"
  | "ACCEPTED"
  | "COMPLETED"
  | "DECLINED"
  | "CANCELLED";

export interface HealthResource {
  resourceReference: string;
  providerDisplayName: string;
  category: HealthResourceCategory;
  serviceArea?: string;
  availabilityStatus?: string;
}

export interface HealthReferral {
  referralReference: string;
  resourceCategory: HealthResourceCategory;
  status: HealthReferralStatus;
  submittedAt?: string;
  lastUpdatedAt?: string;
}

export interface HealthReferralSubmission {
  resourceCategory: HealthResourceCategory;
  residentReference: string;
  consentReference: string;
}

export interface HealthServiceResult<T> {
  success: boolean;
  data?: T;
  message?: string;
}

class HealthService {
  private readonly endpoint = "/health-services";

  /**
   * Retrieve available wellbeing resources.
   */
  async getAvailableResources(
    category?: HealthResourceCategory
  ): Promise<HealthServiceResult<HealthResource[]>> {
    const query = category
      ? `?category=${encodeURIComponent(category)}`
      : "";

    return this.request<HealthResource[]>(
      `${this.endpoint}/resources${query}`,
      "GET"
    );
  }

  /**
   * Retrieve the authenticated resident's referral status.
   */
  async getMyReferrals(): Promise<
    HealthServiceResult<HealthReferral[]>
  > {
    return this.request<HealthReferral[]>(
      `${this.endpoint}/my-referrals`,
      "GET"
    );
  }

  /**
   * Submit a healthcare resource coordination request.
   *
   * The backend must verify resident identity, consent,
   * referral eligibility, and provider authorization.
   */
  async submitReferral(
    submission: HealthReferralSubmission
  ): Promise<HealthServiceResult<HealthReferral>> {
    this.validateReference(submission.residentReference);
    this.validateReference(submission.consentReference);

    if (!submission.resourceCategory) {
      throw new Error("A healthcare resource category is required.");
    }

    return this.request<HealthReferral>(
      `${this.endpoint}/referrals`,
      "POST",
      submission
    );
  }

  /**
   * Retrieve a referral's coordination status.
   */
  async getReferralStatus(
    referralReference: string
  ): Promise<HealthServiceResult<HealthReferral>> {
    this.validateReference(referralReference);

    return this.request<HealthReferral>(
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
  ): Promise<HealthServiceResult<T>> {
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
          message: `Health service request failed: ${response.status}`,
        };
      }

      return (await response.json()) as HealthServiceResult<T>;
    } catch {
      return {
        success: false,
        message: "Unable to communicate with BEAST health services.",
      };
    }
  }

  private validateReference(reference: string): void {
    if (
      !reference ||
      reference.trim().length === 0 ||
      reference.length > 128
    ) {
      throw new Error("A valid reference is required.");
    }
  }
}

export const healthService = new HealthService();
