
import type { UserRole } from "./architecture";
import type { UserSession } from "./session";

export type AuthenticationStatus =
  | "unauthenticated"
  | "authenticating"
  | "authenticated"
  | "expired"
  | "error";

export interface AuthenticationState {
  status: AuthenticationStatus;
  session: UserSession | null;
  error: string | null;
  updatedAt: number;
}

export type AuthenticationAction =
  | { type: "LOGIN_STARTED" }
  | { type: "LOGIN_SUCCEEDED"; session: UserSession }
  | { type: "LOGIN_FAILED"; error: string }
  | { type: "SESSION_EXPIRED" }
  | { type: "LOGGED_OUT" }
  | { type: "SESSION_REFRESHED"; session: UserSession };

export function createInitialAuthenticationState(): AuthenticationState {
  return {
    status: "unauthenticated",
    session: null,
    error: null,
    updatedAt: Date.now()
  };
}

export function authenticationReducer(
  state: AuthenticationState,
  action: AuthenticationAction
): AuthenticationState {
  const updatedAt = Date.now();

  switch (action.type) {
    case "LOGIN_STARTED":
      return {
        status: "authenticating",
        session: null,
        error: null,
        updatedAt
      };

    case "LOGIN_SUCCEEDED":
      return {
        status: "authenticated",
        session: action.session,
        error: null,
        updatedAt
      };

    case "LOGIN_FAILED":
      return {
        status: "error",
        session: null,
        error: action.error,
        updatedAt
      };

    case "SESSION_EXPIRED":
      return {
        status: "expired",
        session: null,
        error: "Your session has expired. Please sign in again.",
        updatedAt
      };

    case "SESSION_REFRESHED":
      return {
        status: "authenticated",
        session: action.session,
        error: null,
        updatedAt
      };

    case "LOGGED_OUT":
      return {
        status: "unauthenticated",
        session: null,
        error: null,
        updatedAt
      };

    default:
      return state;
  }
}

export function isAuthenticated(
  state: AuthenticationState
): boolean {
  return (
    state.status === "authenticated" &&
    state.session !== null
  );
}

export function getAuthenticatedRole(
  state: AuthenticationState
): UserRole | null {
  if (!isAuthenticated(state) || !state.session) {
    return null;
  }

  return state.session.role;
}

export function getAuthenticationError(
  state: AuthenticationState
): string | null {
  return state.status === "error" || state.status === "expired"
    ? state.error
    : null;
}

export function clearAuthenticationError(
  state: AuthenticationState
): AuthenticationState {
  if (!state.error) {
    return state;
  }

  return {
    ...state,
    error: null,
    updatedAt: Date.now()
  };
}
