
export type UserRole =
  | "resident"
  | "member"
  | "administrator"
  | "executive"
  | "governance";

export type ModuleStatus =
  | "planned"
  | "configured"
  | "operational";

export interface ApplicationModule {
  id: string;
  name: string;
  description: string;
  route: string;
  roles: UserRole[];
  status: ModuleStatus;
}

export const APPLICATION_CONFIG = {
  name: "BEAST 3.0 DApp",
  version: "2.0.0",
  organization:
    "New World Order Health And WellBeing Ministries DAO, LLC",
  environment: "development",

  security: {
    requireAuthenticatedAccess: true,
    enforceRoleAuthorization: true,
    protectSensitiveResidentData: true,
    requireBackendVerification: true,
    exposePrivateRecordsOnChain: false,
  },

  modules: [
    {
      id: "resident-services",
      name: "Resident Services",
      description: "Resident access to coordinated services and resources.",
      route: "/resident",
      roles: ["resident", "member"],
      status: "planned",
    },
    {
      id: "member-dashboard",
      name: "Member Dashboard",
      description: "Member profiles, participation, and account services.",
      route: "/member",
      roles: ["member"],
      status: "planned",
    },
    {
      id: "wallet",
      name: "Wallet Integration",
      description: "Ethereum wallet connection and identity association.",
      route: "/wallet",
      roles: ["member", "governance"],
      status: "planned",
    },
    {
      id: "lucr",
      name: "LUCR Token Dashboard",
      description: "Token balances and verified transaction visibility.",
      route: "/lucr",
      roles: ["member", "governance"],
      status: "planned",
    },
    {
      id: "governance",
      name: "DAO Governance",
      description: "Proposal submission, voting, and governance records.",
      route: "/governance",
      roles: ["member", "governance"],
      status: "planned",
    },
    {
      id: "resource-coordination",
      name: "Resource Coordination",
      description: "Household intake and participating agency referrals.",
      route: "/resources",
      roles: ["resident", "member", "administrator"],
      status: "planned",
    },
    {
      id: "administration",
      name: "Executive Administration",
      description: "Administrative oversight and operational management.",
      route: "/administration",
      roles: ["administrator", "executive"],
      status: "planned",
    },
    {
      id: "audit",
      name: "Audit and Accountability",
      description: "Authorized access to system audit records.",
      route: "/audit",
      roles: ["administrator", "executive", "governance"],
      status: "planned",
    },
  ] satisfies ApplicationModule[],
} as const;

export function getModulesForRole(role: UserRole) {
  return APPLICATION_CONFIG.modules.filter((module) =>
    module.roles.includes(role)
  );
}

export function getModuleById(id: string) {
  return APPLICATION_CONFIG.modules.find(
    (module) => module.id === id
  );
}

export function isModuleOperational(id: string): boolean {
  const module = getModuleById(id);

  return module?.status === "operational";
}

export function canAccessModule(
  role: UserRole,
  moduleId: string
): boolean {
  const module = getModuleById(moduleId);

  if (!module) {
    return false;
  }

  return (module.roles as readonly UserRole[]).includes(role);
}
