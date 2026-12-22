
import type { UserRole } from "./architecture";
import type { Permission } from "./permissions";
import type { UserSession } from "./session";

import { validateSession } from "./session";
import { authorizePermission } from "./permissions";

export interface AuthenticationRequest {
  path: string;
  session?: UserSession | null;
  requiredPermission?: Permission;
  allowedRoles?: readonly UserRole[];
}

export interface AuthenticationContext {
  authenticated: boolean;
  userId?: string;
  role?: UserRole;
  path: string;
}

export interface MiddlewareResult {
  allowed: boolean;
  status: number;
  code:
    | "AUTHENTICATION_REQUIRED"
    | "SESSION_INVALID"
    | "ROLE_NOT_AUTHORIZED"
    | "PERMISSION_DENIED"
    | "ACCESS_GRANTED";
  context?: AuthenticationContext;
}

export function authenticationMiddleware(
  request: AuthenticationRequest
): MiddlewareResult {
  const { session, path } = request;

  if (!session) {
    return {
      allowed: false,
      status: 401,
      code: "AUTHENTICATION_REQUIRED",
    };
  }

  const validation = validateSession(session);

  if (!validation.valid) {
    return {
      allowed: false,
      status: 401,
      code: "SESSION_INVALID",
    };
  }

  if (
    request.allowedRoles &&
    !request.allowedRoles.includes(session.role)
  ) {
    return {
      allowed: false,
      status: 403,
      code: "ROLE_NOT_AUTHORIZED",
    };
  }

  if (request.requiredPermission) {
    const authorization = authorizePermission(
      session,
      request.requiredPermission
    );

    if (!authorization.allowed) {
      return {
        allowed: false,
        status: 403,
        code: "PERMISSION_DENIED",
      };
    }
  }

  return {
    allowed: true,
    status: 200,
    code: "ACCESS_GRANTED",
    context: {
      authenticated: true,
      userId: session.userId,
      role: session.role,
      path,
    },
  };
}
