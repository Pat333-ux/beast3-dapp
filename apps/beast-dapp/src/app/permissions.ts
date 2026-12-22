
import type { UserRole } from "./architecture";
import type { UserSession } from "./session";
import { validateSession } from "./session";

export type Permission =
  | "resident:read"
  | "resident:update"
  | "member:read"
  | "member:update"
  | "wallet:read"
  | "wallet:connect"
  | "lucr:read"
  | "governance:read"
  | "governance:propose"
  | "governance:vote"
  | "resources:read"
  | "resources:manage"
  | "administration:read"
  | "administration:manage"
  | "audit:read"
  | "audit:export";

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  resident: [
    "resident:read",
    "resident:update",
    "resources:read",
  ],

  member: [
    "resident:read",
    "resident:update",
    "member:read",
    "member:update",
    "wallet:read",
    "wallet:connect",
    "lucr:read",
    "governance:read",
    "governance:propose",
    "governance:vote",
    "resources:read",
  ],

  administrator: [
    "resident:read",
    "member:read",
    "resources:read",
    "resources:manage",
    "administration:read",
    "administration:manage",
    "audit:read",
  ],

  executive: [
    "administration:read",
    "administration:manage",
    "audit:read",
    "audit:export",
    "resources:read",
  ],

  governance: [
    "wallet:read",
    "lucr:read",
    "governance:read",
    "governance:propose",
    "governance:vote",
    "audit:read",
  ],
};

export interface PermissionResult {
  allowed: boolean;
  permission: Permission;
  reason?: string;
}

export function getRolePermissions(
  role: UserRole
): Permission[] {
  return [...ROLE_PERMISSIONS[role]];
}

export function hasPermission(
  role: UserRole,
  permission: Permission
): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function authorizePermission(
  session: UserSession | null | undefined,
  permission: Permission
): PermissionResult {
  if (!session) {
    return {
      allowed: false,
      permission,
      reason: "AUTHENTICATION_REQUIRED",
    };
  }

  const validation = validateSession(session);

  if (!validation.valid) {
    return {
      allowed: false,
      permission,
      reason: "INVALID_OR_EXPIRED_SESSION",
    };
  }

  const allowed = hasPermission(session.role, permission);

  return {
    allowed,
    permission,
    reason: allowed ? undefined : "PERMISSION_DENIED",
  };
}

export function getPermissionsByCategory(
  role: UserRole,
  category: string
): Permission[] {
  return ROLE_PERMISSIONS[role].filter(
    (permission) => permission.startsWith(`${category}:`)
  );
}
