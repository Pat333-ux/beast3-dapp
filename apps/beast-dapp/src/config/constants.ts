
/**
 * BEAST 3.0 DApp
 * Central Platform Constants
 *
 * Shared configuration values for application identity,
 * Ethereum connectivity, LUCR infrastructure,
 * governance, and service coordination.
 */

export const BEAST_CONFIG = {
  name: "BEAST 3.0",
  application: "BEAST 3.0 DApp",
  version: "3.0.0",
  organization:
    "New World Order Health And WellBeing Ministries DAO, LLC",
  description:
    "Unified decentralized governance and wellbeing platform",
  defaultEnvironment: "development"
} as const;

export const APP_ROUTES = {
  dashboard: "/",
  members: "/members",
  lucr: "/lucr",
  governance: "/governance",
  residentServices: "/resident-services",
  administration: "/administration",
  audit: "/audit"
} as const;

export const ETHEREUM_NETWORKS = {
  mainnet: {
    chainId: 1,
    name: "Ethereum Mainnet",
    currency: "ETH"
  },
  sepolia: {
    chainId: 11155111,
    name: "Sepolia Test Network",
    currency: "ETH"
  }
} as const;

export const LUCR_CONFIG = {
  tokenSymbol: "LUCR",
  displayName: "LUCR Token",
  decimals: 18,
  defaultNetwork: "sepolia",
  minimumDisplayPrecision: 2
} as const;

export const WALLET_CONFIG = {
  provider: "MetaMask",
  standard: "EIP-1193",
  reconnectOnLoad: false,
  requestAccountsOnConnect: true
} as const;

export const GOVERNANCE_CONFIG = {
  proposalStatuses: [
    "draft",
    "active",
    "passed",
    "rejected",
    "executed",
    "cancelled"
  ],
  defaultVotingDurationDays: 7
} as const;

export const AUDIT_CONFIG = {
  enabled: true,
  recordAuthenticationEvents: true,
  recordGovernanceEvents: true,
  recordAdministrativeEvents: true
} as const;

export const SERVICE_CONFIG = {
  memberServicesEnabled: true,
  residentServicesEnabled: true,
  resourceCoordinationEnabled: true,
  executiveAdministrationEnabled: true
} as const;

export const API_CONFIG = {
  baseUrl:
    import.meta.env.VITE_BEAST_API_URL ?? "/api",
  timeoutMs: 15000
} as const;

export const SUPPORTED_ENVIRONMENTS = [
  "development",
  "staging",
  "production"
] as const;
