
import type { UserRole } from "./architecture";
import { getModuleById } from "./architecture";

export interface ApplicationRoute {
  id: string;
  path: string;
  moduleId: string;
  title: string;
  allowedRoles: readonly UserRole[];
  requiresAuthentication: boolean;
}

export const APPLICATION_ROUTES: ApplicationRoute[] = [
  {
    id: "resident",
    path: "/resident",
    moduleId: "resident-services",
    title: "Resident Services",
    allowedRoles: ["resident", "member"],
    requiresAuthentication: true,
  },
  {
    id: "member",
    path: "/member",
    moduleId: "member-dashboard",
    title: "Member Dashboard",
    allowedRoles: ["member"],
    requiresAuthentication: true,
  },
  {
    id: "wallet",
    path: "/wallet",
    moduleId: "wallet",
    title: "Digital Wallet",
    allowedRoles: ["member", "governance"],
    requiresAuthentication: true,
  },
  {
    id: "lucr",
    path: "/lucr",
    moduleId: "lucr",
    title: "LUCR Dashboard",
    allowedRoles: ["member", "governance"],
    requiresAuthentication: true,
  },
  {
    id: "governance",
    path: "/governance",
    moduleId: "governance",
    title: "DAO Governance",
    allowedRoles: ["member", "governance"],
    requiresAuthentication: true,
  },
  {
    id: "resources",
    path: "/resources",
    moduleId: "resource-coordination",
    title: "Resource Coordination",
    allowedRoles: ["resident", "member", "administrator"],
    requiresAuthentication: true,
  },
  {
    id: "administration",
    path: "/administration",
    moduleId: "administration",
    title: "Executive Administration",
    allowedRoles: ["administrator", "executive"],
    requiresAuthentication: true,
  },
  {
    id: "audit",
    path: "/audit",
    moduleId: "audit",
    title: "Audit and Accountability",
    allowedRoles: ["administrator", "executive", "governance"],
    requiresAuthentication: true,
  },
];

export type RouteAccessResult =
  | { allowed: true; route: ApplicationRoute }
  | {
      allowed: false;
      reason:
        | "ROUTE_NOT_FOUND"
        | "AUTHENTICATION_REQUIRED"
        | "ROLE_NOT_AUTHORIZED"
        | "MODULE_UNAVAILABLE";
    };

export function resolveApplicationRoute(
  path: string,
  authenticated: boolean,
  role?: UserRole
): RouteAccessResult {
  const route = APPLICATION_ROUTES.find(
    (item) => item.path === path
  );

  if (!route) {
    return {
      allowed: false,
      reason: "ROUTE_NOT_FOUND",
    };
  }

  if (route.requiresAuthentication && !authenticated) {
    return {
      allowed: false,
      reason: "AUTHENTICATION_REQUIRED",
    };
  }

  if (!role || !route.allowedRoles.includes(role)) {
    return {
      allowed: false,
      reason: "ROLE_NOT_AUTHORIZED",
    };
  }

  const module = getModuleById(route.moduleId);

  if (!module || module.status !== "operational") {
    return {
      allowed: false,
      reason: "MODULE_UNAVAILABLE",
    };
  }

  return {
    allowed: true,
    route,
  };
}
