
/**
 * BEAST 3.0 Authentication Service
 *
 * Handles frontend communication with the BEAST authentication API.
 *
 * Authentication credentials and session validation remain
 * under backend control.
 *
 * This service does not implement password storage,
 * password hashing, or identity verification.
 */

export interface AuthenticatedUser {
  userReference: string;
  displayName: string;
  email?: string;
  roles: string[];
  authenticated: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthenticationResult<T> {
  success: boolean;
  data?: T;
  message?: string;
}

class AuthService {
  private readonly endpoint = "/auth";

  /**
   * Authenticate a member through the BEAST backend.
   */
  async login(
    credentials: LoginCredentials
  ): Promise<AuthenticationResult<AuthenticatedUser>> {
    if (!credentials.email.trim() || !credentials.password) {
      throw new Error("Email and password are required.");
    }

    return this.request<AuthenticatedUser>(
      `${this.endpoint}/login`,
      "POST",
      credentials
    );
  }

  /**
   * Verify the current authenticated session.
   */
  async getSession(): Promise<
    AuthenticationResult<AuthenticatedUser>
  > {
    return this.request<AuthenticatedUser>(
      `${this.endpoint}/session`,
      "GET"
    );
  }

  /**
   * End the current authenticated session.
   */
  async logout(): Promise<AuthenticationResult<{ loggedOut: boolean }>> {
    return this.request<{ loggedOut: boolean }>(
      `${this.endpoint}/logout`,
      "POST"
    );
  }

  /**
   * Shared authentication request handler.
   */
  private async request<T>(
    path: string,
    method: "GET" | "POST",
    body?: unknown
  ): Promise<AuthenticationResult<T>> {
    try {
      const apiBase =
        import.meta.env.VITE_BEAST_API_URL?.replace(/\/$/, "") ?? "";

      const response = await fetch(`${apiBase}${path}`, {
        method,
        credentials: "include",
        headers: {
          Accept: "application/json",
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });

      if (!response.ok) {
        return {
          success: false,
          message:
            response.status === 401
              ? "Authentication failed or session expired."
              : `Authentication request failed: ${response.status}`,
        };
      }

      return (await response.json()) as AuthenticationResult<T>;
    } catch {
      return {
        success: false,
        message: "Unable to communicate with BEAST authentication services.",
      };
    }
  }
}

export const authService = new AuthService();
