export type CacheInvalidationTrigger =
  | "resident-update"
  | "member-update"
  | "governance-update"
  | "lucr-transaction"
  | "administrative-update"
  | "manual-refresh"
  | "session-change";

export interface CacheInvalidationRule {
  trigger: CacheInvalidationTrigger;
  resources: string[];
  reason: string;
}

export interface CacheInvalidationResult {
  trigger: CacheInvalidationTrigger;
  requestedKeys: number;
  invalidatedKeys: number;
  completedAt: number;
}

const INVALIDATION_RULES: Record<
  CacheInvalidationTrigger,
  CacheInvalidationRule
> = {
  "resident-update": {
    trigger: "resident-update",
    resources: ["resident-summary", "resident-applications"],
    reason: "Resident information changed."
  },
  "member-update": {
    trigger: "member-update",
    resources: ["member-profile", "member-directory"],
    reason: "Member information changed."
  },
  "governance-update": {
    trigger: "governance-update",
    resources: ["governance-proposals", "governance-results"],
    reason: "Governance information changed."
  },
  "lucr-transaction": {
    trigger: "lucr-transaction",
    resources: ["lucr-balances", "lucr-transactions"],
    reason: "LUCR transaction activity changed."
  },
  "administrative-update": {
    trigger: "administrative-update",
    resources: ["administrative-dashboard", "system-summary"],
    reason: "Administrative information changed."
  },
  "manual-refresh": {
    trigger: "manual-refresh",
    resources: [],
    reason: "Manual refresh requested."
  },
  "session-change": {
    trigger: "session-change",
    resources: ["member-profile", "resident-summary"],
    reason: "The active session changed."
  }
};

export class ApiQueryCacheInvalidationPolicy {
  getRule(
    trigger: CacheInvalidationTrigger
  ): CacheInvalidationRule {
    return INVALIDATION_RULES[trigger];
  }

  getResources(
    trigger: CacheInvalidationTrigger
  ): string[] {
    return [...INVALIDATION_RULES[trigger].resources];
  }

  getAllRules(): CacheInvalidationRule[] {
    return Object.values(INVALIDATION_RULES).map((rule) => ({
      ...rule,
      resources: [...rule.resources]
    }));
  }

  isValidTrigger(value: string): value is CacheInvalidationTrigger {
    return Object.prototype.hasOwnProperty.call(
      INVALIDATION_RULES,
      value
    );
  }
}
