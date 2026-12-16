
import { cloudApiService } from "./cloudApiService";

/**
 * BEAST 3.0 Database Service
 *
 * Frontend-facing data access layer.
 *
 * All database operations are performed through the
 * authenticated BEAST backend API.
 *
 * This service does not connect directly to PostgreSQL,
 * Google Cloud SQL, or any database driver.
 */

export interface DatabaseRecord {
  id: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MemberRecord extends DatabaseRecord {
  memberReference: string;
  displayName: string;
  membershipStatus: string;
}

export interface GovernanceRecord extends DatabaseRecord {
  proposalReference: string;
  title: string;
  status: string;
  submittedAt?: string;
}

export interface ResourceRecord extends DatabaseRecord {
  resourceReference: string;
  status: string;
  category?: string;
}

export interface DatabaseResult<T> {
  success: boolean;
  data?: T;
  message?: string;
}

class DatabaseService {
  private readonly basePath = "/data";

  /**
   * Retrieve a member record using a non-PII reference.
   */
  async getMemberRecord(
    memberReference: string
  ): Promise<DatabaseResult<MemberRecord>> {
    this.validateReference(memberReference);

    return this.request<MemberRecord>(
      `${this.basePath}/members/${encodeURIComponent(memberReference)}`
    );
  }

  /**
   * Retrieve governance records.
   */
  async getGovernanceRecords(): Promise<
    DatabaseResult<GovernanceRecord[]>
  > {
    return this.request<GovernanceRecord[]>(
      `${this.basePath}/governance`
    );
  }

  /**
   * Retrieve a specific governance proposal.
   */
  async getGovernanceRecord(
    proposalReference: string
  ): Promise<DatabaseResult<GovernanceRecord>> {
    this.validateReference(proposalReference);

    return this.request<GovernanceRecord>(
      `${this.basePath}/governance/${encodeURIComponent(
        proposalReference
      )}`
    );
  }

  /**
   * Retrieve resource coordination status.
   */
  async getResourceRecord(
    resourceReference: string
  ): Promise<DatabaseResult<ResourceRecord>> {
    this.validateReference(resourceReference);

    return this.request<ResourceRecord>(
      `${this.basePath}/resources/${encodeURIComponent(
        resourceReference
      )}`
    );
  }

  /**
   * Shared backend request handler.
   */
  private async request<T>(
    endpoint: string
  ): Promise<DatabaseResult<T>> {
    try {
      const response = await fetch(
        `${this.getApiBaseUrl()}${endpoint}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          credentials: "include",
        }
      );

      if (!response.ok) {
        return {
          success: false,
          message: `Backend request failed: ${response.status}`,
        };
      }

      const result = (await response.json()) as DatabaseResult<T>;

      return result;
    } catch {
      return {
        success: false,
        message: "Unable to reach the BEAST backend service.",
      };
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

  /**
   * Reject empty or malformed record references.
   */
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

export const databaseService = new DatabaseService();
