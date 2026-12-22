
export const API_ENDPOINTS = {
  authentication: {
    csrf: "/auth/csrf",
    login: "/auth/login",
    logout: "/auth/logout",
    session: "/auth/session",
    refresh: "/auth/refresh"
  },

  residents: {
    profile: "/api/v1/residents/profile",
    services: "/api/v1/residents/services",
    applications: "/api/v1/residents/applications",
    resources: "/api/v1/residents/resources",
    notifications: "/api/v1/residents/notifications"
  },

  members: {
    profile: "/api/v1/members/profile",
    dashboard: "/api/v1/members/dashboard",
    membership: "/api/v1/members/status"
  },

  lucr: {
    balance: "/api/v1/lucr/balance",
    transactions: "/api/v1/lucr/transactions",
    staking: "/api/v1/lucr/staking",
    rewards: "/api/v1/lucr/rewards"
  },

  governance: {
    proposals: "/api/v1/governance/proposals",
    voting: "/api/v1/governance/voting",
    participation: "/api/v1/governance/participation"
  },

  administration: {
    dashboard: "/api/v1/admin/dashboard",
    auditEvents: "/api/v1/admin/audit-events",
    systemHealth: "/api/v1/admin/system-health"
  }
} as const;

export type ApiEndpointGroup = keyof typeof API_ENDPOINTS;

export type ApiEndpoint<
  T extends ApiEndpointGroup
> = typeof API_ENDPOINTS[T][keyof typeof API_ENDPOINTS[T]];

export function getApiEndpoint(
  group: ApiEndpointGroup,
  endpoint: string
): string {
  const groupEndpoints = API_ENDPOINTS[group] as Record<
    string,
    string
  >;

  const resolvedEndpoint = groupEndpoints[endpoint];

  if (!resolvedEndpoint) {
    throw new Error(
      `Unknown API endpoint "${endpoint}" in group "${group}".`
    );
  }

  return resolvedEndpoint;
}

export function getAllApiEndpoints(): string[] {
  return Object.values(API_ENDPOINTS).flatMap((group) =>
    Object.values(group)
  );
}
