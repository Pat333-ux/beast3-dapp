
/**
 * BEAST 3.0 Member Service
 *
 * Provides frontend access to authenticated membership records.
 *
 * The backend remains responsible for identity verification,
 * authorization, membership decisions, and protected data.
 */

export type MemberStatus =
  | "PENDING"
  | "ACTIVE"
  | "SUSPENDED"
  | "INACTIVE"
  | "REJECTED";

export interface MemberProfile {
  memberReference: string;
  displayName: string;
  email?: string;
  membershipStatus: MemberStatus;
  joinedAt?: string;
  role?: string;
}

export interface MemberRegistration {
  displayName: string;
  email: string;
}

export interface MemberUpdate {
  displayName?: string;
  email?: string;
}

export interface MemberServiceResult<T> {
  success: boolean;
  data?: T;
  message?: string;
}

class MemberService {
  private readonly endpoint = "/members";

  /**
   * Retrieve the authenticated member's profile.
   */
  async getMyProfile(): Promise<
    MemberServiceResult<MemberProfile>
  > {
    return this.request<MemberProfile>(
      `${this.endpoint}/me`,
      "GET"
    );
  }

  /**
   * Retrieve a member using a non-PII reference.
   * Backend permissions must determine whether access is allowed.
   */
  async getMember(
    memberReference: string
  ): Promise<MemberServiceResult<MemberProfile>> {
    this.validateReference(memberReference);

    return this.request<MemberProfile>(
      `${this.endpoint}/${encodeURIComponent(memberReference)}`,
      "GET"
    );
  }

  /**
   * Submit a membership registration request.
   */
  async register(
    registration: MemberRegistration
  ): Promise<MemberServiceResult<{ requestReference: string }>> {
    if (!registration.displayName.trim()) {
      throw new Error("Display name is required.");
    }

    if (
      !registration.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registration.email)
    ) {
      throw new Error("A valid email address is required.");
    }

    return this.request<{ requestReference: string }>(
      `${this.endpoint}/registration`,
      "POST",
      registration
    );
  }

  /**
   * Update the authenticated member's permitted profile fields.
   */
  async updateMyProfile(
    update: MemberUpdate
  ): Promise<MemberServiceResult<MemberProfile>> {
    if (!update.displayName && !update.email) {
      throw new Error("At least one profile field is required.");
    }

    if (update.displayName && update.displayName.length > 120) {
      throw new Error("Display name is too long.");
    }

    if (
      update.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(update.email)
    ) {
      throw new Error("A valid email address is required.");
    }

    return this.request<MemberProfile>(
      `${this.endpoint}/me`,
      "PATCH",
      update
    );
  }

  /**
   * Shared backend communication.
   */
  private async request<T>(
    path: string,
    method: "GET" | "POST" | "PATCH",
    body?: unknown
  ): Promise<MemberServiceResult<T>> {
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
          message: `Member service request failed: ${response.status}`,
        };
      }

      return (await response.json()) as MemberServiceResult<T>;
    } catch {
      return {
        success: false,
        message: "Unable to communicate with BEAST membership services.",
      };
    }
  }

  private validateReference(reference: string): void {
    if (
      !reference ||
      reference.trim().length === 0 ||
      reference.length > 128
    ) {
      throw new Error("A valid member reference is required.");
    }
  }
}

export const memberService = new MemberService();
