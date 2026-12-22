
import type { UserSession } from "./session";
import {
  createInitialAuthenticationState,
  authenticationReducer,
  type AuthenticationState
} from "./authentication-state";
import {
  createAuthenticationStorage,
  type AuthenticationStorage
} from "./authentication-storage";

export interface AuthenticationSessionManagerOptions {
  storage?: AuthenticationStorage;
  onStateChange?: (state: AuthenticationState) => void;
}

export interface AuthenticationSessionManager {
  getState(): AuthenticationState;
  restore(): AuthenticationState;
  beginLogin(): AuthenticationState;
  completeLogin(session: UserSession): AuthenticationState;
  failLogin(error: string): AuthenticationState;
  expireSession(): AuthenticationState;
  refreshSession(session: UserSession): AuthenticationState;
  logout(): AuthenticationState;
}

export function createAuthenticationSessionManager(
  options: AuthenticationSessionManagerOptions = {}
): AuthenticationSessionManager {
  const storage =
    options.storage ?? createAuthenticationStorage();

  let state = createInitialAuthenticationState();

  function update(
    action:
      | { type: "LOGIN_STARTED" }
      | { type: "LOGIN_SUCCEEDED"; session: UserSession }
      | { type: "LOGIN_FAILED"; error: string }
      | { type: "SESSION_EXPIRED" }
      | { type: "SESSION_REFRESHED"; session: UserSession }
      | { type: "LOGGED_OUT" }
  ): AuthenticationState {
    state = authenticationReducer(state, action);

    if (
      state.status === "authenticated" ||
      state.status === "unauthenticated" ||
      state.status === "expired" ||
      state.status === "error"
    ) {
      storage.write(state);
    }

    options.onStateChange?.(state);

    return state;
  }

  return {
    getState(): AuthenticationState {
      return state;
    },

    restore(): AuthenticationState {
      const restored = storage.read();

      if (
        restored &&
        restored.status === "authenticated" &&
        restored.session
      ) {
        // Restored client state is not proof of authentication.
        // The backend must revalidate the session before protected access.
        state = {
          ...restored,
          status: "unauthenticated",
          session: null,
          error: null,
          updatedAt: Date.now()
        };

        options.onStateChange?.(state);
        return state;
      }

      state = createInitialAuthenticationState();
      options.onStateChange?.(state);

      return state;
    },

    beginLogin(): AuthenticationState {
      return update({ type: "LOGIN_STARTED" });
    },

    completeLogin(session: UserSession): AuthenticationState {
      return update({
        type: "LOGIN_SUCCEEDED",
        session
      });
    },

    failLogin(error: string): AuthenticationState {
      return update({
        type: "LOGIN_FAILED",
        error
      });
    },

    expireSession(): AuthenticationState {
      storage.clear();

      return update({
        type: "SESSION_EXPIRED"
      });
    },

    refreshSession(session: UserSession): AuthenticationState {
      return update({
        type: "SESSION_REFRESHED",
        session
      });
    },

    logout(): AuthenticationState {
      storage.clear();

      return update({
        type: "LOGGED_OUT"
      });
    }
  };
}
