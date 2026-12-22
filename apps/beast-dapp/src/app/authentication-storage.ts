
import type { AuthenticationState } from "./authentication-state";

export interface AuthenticationStorage {
  read(): AuthenticationState | null;
  write(state: AuthenticationState): void;
  clear(): void;
}

export interface AuthenticationStorageOptions {
  storageKey?: string;
}

const DEFAULT_STORAGE_KEY = "beast3.authentication.state";

function isAuthenticationState(
  value: unknown
): value is AuthenticationState {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  const validStatuses = [
    "unauthenticated",
    "authenticating",
    "authenticated",
    "expired",
    "error"
  ];

  return (
    typeof candidate.status === "string" &&
    validStatuses.includes(candidate.status) &&
    (candidate.session === null ||
      typeof candidate.session === "object") &&
    (candidate.error === null ||
      typeof candidate.error === "string") &&
    typeof candidate.updatedAt === "number"
  );
}

export function createAuthenticationStorage(
  options: AuthenticationStorageOptions = {}
): AuthenticationStorage {
  const storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY;

  function getStorage(): Storage | null {
    if (typeof window === "undefined") {
      return null;
    }

    try {
      return window.sessionStorage;
    } catch {
      return null;
    }
  }

  return {
    read(): AuthenticationState | null {
      const storage = getStorage();

      if (!storage) {
        return null;
      }

      try {
        const serialized = storage.getItem(storageKey);

        if (!serialized) {
          return null;
        }

        const parsed: unknown = JSON.parse(serialized);

        return isAuthenticationState(parsed)
          ? parsed
          : null;
      } catch {
        return null;
      }
    },

    write(state: AuthenticationState): void {
      const storage = getStorage();

      if (!storage) {
        return;
      }

      try {
        storage.setItem(
          storageKey,
          JSON.stringify(state)
        );
      } catch {
        // Storage may be unavailable or full.
      }
    },

    clear(): void {
      const storage = getStorage();

      if (!storage) {
        return;
      }

      try {
        storage.removeItem(storageKey);
      } catch {
        // Clearing storage must not crash the application.
      }
    }
  };
}
