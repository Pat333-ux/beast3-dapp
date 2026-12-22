
import {
  createCsrfProtection,
  type CsrfProtection
} from "./authentication-csrf";

export interface SecureApiClientOptions {
  baseUrl: string;
  csrfProtection?: CsrfProtection;
  fetchImplementation?: typeof fetch;
  timeoutMs?: number;
  defaultHeaders?: Record<string, string>;
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  requiresCsrf?: boolean;
  signal?: AbortSignal;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  ok: boolean;
}

export class SecureApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly responseBody?: unknown
  ) {
    super(message);
    this.name = "SecureApiError";
  }
}

export function createSecureApiClient(
  options: SecureApiClientOptions
) {
  const fetcher = options.fetchImplementation ?? fetch;
  const timeoutMs = options.timeoutMs ?? 15_000;

  if (!options.baseUrl.startsWith("https://")) {
    throw new Error("API base URL must use HTTPS.");
  }

  const csrfProtection =
    options.csrfProtection ??
    createCsrfProtection({
      tokenEndpoint: `${options.baseUrl.replace(/\/$/, "")}/auth/csrf`,
      fetchImplementation: fetcher
    });

  async function request<T>(
    path: string,
    requestOptions: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> {
    if (
      !path.startsWith("/") ||
      path.startsWith("//") ||
      path.includes("..")
    ) {
      throw new Error("API path must be a safe relative path.");
    }

    const method = requestOptions.method ?? "GET";
    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      timeoutMs
    );

    const headers: Record<string, string> = {
      Accept: "application/json",
      ...options.defaultHeaders,
      ...requestOptions.headers
    };

    if (requestOptions.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    if (
      requestOptions.requiresCsrf ??
      ["POST", "PUT", "PATCH", "DELETE"].includes(method)
    ) {
      Object.assign(
        headers,
        await csrfProtection.getRequestHeaders()
      );
    }

    try {
      const response = await fetcher(
        `${options.baseUrl.replace(/\/$/, "")}${path}`,
        {
          method,
          headers,
          credentials: "include",
          cache: "no-store",
          body:
            requestOptions.body === undefined
              ? undefined
              : JSON.stringify(requestOptions.body),
          signal: requestOptions.signal ?? controller.signal
        }
      );

      const responseText = await response.text();

      let responseBody: unknown = null;

      if (responseText) {
        try {
          responseBody = JSON.parse(responseText);
        } catch {
          responseBody = responseText;
        }
      }

      if (!response.ok) {
        throw new SecureApiError(
          `API request failed with status ${response.status}.`,
          response.status,
          responseBody
        );
      }

      return {
        data: responseBody as T,
        status: response.status,
        ok: true
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    request,
    get<T>(path: string, headers?: Record<string, string>) {
      return request<T>(path, {
        method: "GET",
        headers
      });
    },
    post<T>(path: string, body: unknown) {
      return request<T>(path, {
        method: "POST",
        body
      });
    },
    put<T>(path: string, body: unknown) {
      return request<T>(path, {
        method: "PUT",
        body
      });
    },
    patch<T>(path: string, body: unknown) {
      return request<T>(path, {
        method: "PATCH",
        body
      });
    },
    delete<T>(path: string) {
      return request<T>(path, {
        method: "DELETE"
      });
    },
    clearCsrfToken() {
      csrfProtection.clearToken();
    }
  };
}
