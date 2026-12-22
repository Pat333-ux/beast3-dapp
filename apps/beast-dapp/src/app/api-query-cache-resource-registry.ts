export type CacheResourceCategory =
  | "resident"
  | "member"
  | "governance"
  | "lucr"
  | "administration"
  | "system";

export interface CacheResourceDefinition {
  id: string;
  category: CacheResourceCategory;
  description: string;
  sensitive: boolean;
  defaultTtlMs: number;
  invalidationTriggers: string[];
}

const RESOURCE_DEFINITIONS: CacheResourceDefinition[] = [
  {
    id: "resident-summary",
    category: "resident",
    description: "Non-sensitive resident dashboard summary.",
    sensitive: false,
    defaultTtlMs: 30_000,
    invalidationTriggers: ["resident-update", "session-change"]
  },
  {
    id: "resident-applications",
    category: "resident",
    description: "Resident application status metadata.",
    sensitive: true,
    defaultTtlMs: 10_000,
    invalidationTriggers: ["resident-update"]
  },
  {
    id: "member-profile",
    category: "member",
    description: "Member profile information.",
    sensitive: true,
    defaultTtlMs: 30_000,
    invalidationTriggers: ["member-update", "session-change"]
  },
  {
    id: "member-directory",
    category: "member",
    description: "Approved, non-private member directory data.",
    sensitive: false,
    defaultTtlMs: 60_000,
    invalidationTriggers: ["member-update"]
  },
  {
    id: "governance-proposals",
    category: "governance",
    description: "Published governance proposal information.",
    sensitive: false,
    defaultTtlMs: 30_000,
    invalidationTriggers: ["governance-update"]
  },
  {
    id: "governance-results",
    category: "governance",
    description: "Published governance voting results.",
    sensitive: false,
    defaultTtlMs: 30_000,
    invalidationTriggers: ["governance-update"]
  },
  {
    id: "lucr-balances",
    category: "lucr",
    description: "Wallet-specific LUCR balance information.",
    sensitive: true,
    defaultTtlMs: 10_000,
    invalidationTriggers: ["lucr-transaction"]
  },
  {
    id: "lucr-transactions",
    category: "lucr",
    description: "Wallet-specific LUCR transaction history.",
    sensitive: true,
    defaultTtlMs: 10_000,
    invalidationTriggers: ["lucr-transaction"]
  },
  {
    id: "administrative-dashboard",
    category: "administration",
    description: "Administrative dashboard summary.",
    sensitive: true,
    defaultTtlMs: 15_000,
    invalidationTriggers: ["administrative-update"]
  },
  {
    id: "system-summary",
    category: "system",
    description: "Non-secret application status information.",
    sensitive: false,
    defaultTtlMs: 30_000,
    invalidationTriggers: ["administrative-update"]
  }
];

export class ApiQueryCacheResourceRegistry {
  private readonly resources = new Map<
    string,
    CacheResourceDefinition
  >();

  constructor() {
    for (const resource of RESOURCE_DEFINITIONS) {
      this.resources.set(resource.id, resource);
    }
  }

  get(id: string): CacheResourceDefinition | undefined {
    const resource = this.resources.get(id);

    return resource ? { ...resource } : undefined;
  }

  getByCategory(
    category: CacheResourceCategory
  ): CacheResourceDefinition[] {
    return [...this.resources.values()]
      .filter((resource) => resource.category === category)
      .map((resource) => ({ ...resource }));
  }

  getByTrigger(trigger: string): CacheResourceDefinition[] {
    return [...this.resources.values()]
      .filter((resource) =>
        resource.invalidationTriggers.includes(trigger)
      )
      .map((resource) => ({ ...resource }));
  }

  getAll(): CacheResourceDefinition[] {
    return [...this.resources.values()].map((resource) => ({
      ...resource,
      invalidationTriggers: [...resource.invalidationTriggers]
    }));
  }

  isCacheAllowed(id: string): boolean {
    const resource = this.resources.get(id);

    return resource !== undefined && !resource.sensitive;
  }

  getDefaultTtl(id: string): number | undefined {
    return this.resources.get(id)?.defaultTtlMs;
  }
}
