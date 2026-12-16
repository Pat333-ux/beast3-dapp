
/**
 * BEAST 3.0 Governance Service
 *
 * Frontend interface for DAO governance operations.
 *
 * The backend must independently enforce:
 * - Member authentication
 * - Governance permissions
 * - Proposal eligibility
 * - Voting rules and deadlines
 * - Duplicate-vote prevention
 * - Audit logging
 */

export type ProposalStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ACTIVE"
  | "APPROVED"
  | "REJECTED"
  | "EXECUTED"
  | "CANCELLED";

export interface GovernanceProposal {
  proposalReference: string;
  title: string;
  description: string;
  status: ProposalStatus;
  submittedAt?: string;
  votingEndsAt?: string;
}

export interface ProposalSubmission {
  title: string;
  description: string;
}

export type VoteChoice = "FOR" | "AGAINST" | "ABSTAIN";

export interface VoteSubmission {
  proposalReference: string;
  choice: VoteChoice;
}

export interface GovernanceResult<T> {
  success: boolean;
  data?: T;
  message?: string;
}

class GovernanceService {
  private readonly basePath = "/governance";

  /**
   * Retrieve all proposals visible to the authenticated member.
   */
  async getProposals(): Promise<
    GovernanceResult<GovernanceProposal[]>
  > {
    return this.request<GovernanceProposal[]>(
      this.basePath,
      "GET"
    );
  }

  /**
   * Retrieve one proposal.
   */
  async getProposal(
    proposalReference: string
  ): Promise<GovernanceResult<GovernanceProposal>> {
    this.validateReference(proposalReference);

    return this.request<GovernanceProposal>(
      `${this.basePath}/${encodeURIComponent(proposalReference)}`,
      "GET"
    );
  }

  /**
   * Submit a proposal for backend validation.
   */
  async submitProposal(
    proposal: ProposalSubmission
  ): Promise<GovernanceResult<GovernanceProposal>> {
    if (!proposal.title.trim() || !proposal.description.trim()) {
      throw new Error("Proposal title and description are required.");
    }

    if (proposal.title.length > 160) {
      throw new Error("Proposal title is too long.");
    }

    if (proposal.description.length > 10000) {
      throw new Error("Proposal description is too long.");
    }

    return this.request<GovernanceProposal>(
      this.basePath,
      "POST",
      proposal
    );
  }

  /**
   * Submit a member's vote for backend validation.
   *
   * The backend must verify eligibility, voting period,
   * membership status, and duplicate-vote rules.
   */
  async submitVote(
    vote: VoteSubmission
  ): Promise<GovernanceResult<{ receiptReference: string }>> {
    this.validateReference(vote.proposalReference);

    if (!["FOR", "AGAINST", "ABSTAIN"].includes(vote.choice)) {
      throw new Error("Invalid voting choice.");
    }

    return this.request<{ receiptReference: string }>(
      `${this.basePath}/${encodeURIComponent(
        vote.proposalReference
      )}/votes`,
      "POST",
      { choice: vote.choice }
    );
  }

  /**
   * Shared backend request handler.
   */
  private async request<T>(
    endpoint: string,
    method: "GET" | "POST",
    body?: unknown
  ): Promise<GovernanceResult<T>> {
    try {
      const apiBase =
        import.meta.env.VITE_BEAST_API_URL?.replace(/\/$/, "") ?? "";

      const response = await fetch(`${apiBase}${endpoint}`, {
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
          message: `Governance request failed: ${response.status}`,
        };
      }

      return (await response.json()) as GovernanceResult<T>;
    } catch {
      return {
        success: false,
        message: "Unable to communicate with BEAST governance services.",
      };
    }
  }

  private validateReference(reference: string): void {
    if (
      !reference ||
      reference.trim().length === 0 ||
      reference.length > 128
    ) {
      throw new Error("A valid proposal reference is required.");
    }
  }
}

export const governanceService = new GovernanceService();
