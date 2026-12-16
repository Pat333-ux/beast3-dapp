
/**
 * BEAST 3.0 DApp
 * Centralized Application Type Definitions
 *
 * Defines shared data structures for members, wallets,
 * LUCR infrastructure, governance, resident services,
 * and executive administration.
 */

export type UUID = string;

export type ISODateString = string;

export type AccountRole =
  | "member"
  | "resident"
  | "administrator"
  | "executive"
  | "governance";

export type AccountStatus =
  | "pending"
  | "active"
  | "suspended"
  | "inactive";

export interface MemberProfile {
  id: UUID;
  firstName: string;
  lastName: string;
  email: string;
  role: AccountRole;
  status: AccountStatus;
  walletAddress?: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface WalletConnection {
  address: string;
  chainId: number;
  connected: boolean;
  provider: string;
}

export interface LUCRTokenBalance {
  walletAddress: string;
  balance: string;
  symbol: "LUCR";
  decimals: number;
  chainId: number;
}

export type GovernanceProposalStatus =
  | "draft"
  | "active"
  | "passed"
  | "rejected"
  | "executed"
  | "cancelled";

export interface GovernanceProposal {
  id: UUID;
  title: string;
  description: string;
  proposer: string;
  status: GovernanceProposalStatus;
  votesFor: number;
  votesAgainst: number;
  createdAt: ISODateString;
  expiresAt?: ISODateString;
}

export type ResourceReferralStatus =
  | "submitted"
  | "under_review"
  | "referred"
  | "completed"
  | "closed";

export interface ResourceReferral {
  id: UUID;
  householdReference: string;
  resourceCategory: string;
  status: ResourceReferralStatus;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface AuditEvent {
  id: UUID;
  eventType: string;
  actorReference: string;
  resourceReference: string;
  timestamp: ISODateString;
  outcome: "success" | "failure";
}

export interface PlatformStatus {
  application: "BEAST 3.0";
  version: string;
  environment: "development" | "staging" | "production";
  initialized: boolean;
}
