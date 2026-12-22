
export interface CsrfTokenResponse {
  token: string;
}

export interface CsrfProtectionOptions {
  tokenEndpoint: string;
  fetchImplementation?: typeof fetch;
  timeoutMs?: number;
}

export interface CsrfProtection {
  getToken(): Promise<string>;
  clearToken(): void;
  getRequestHeaders(): Promise<Record<string, string>>;
}

export function createCsrfProtection(
  options: CsrfProtectionOptions
): CsrfProtection {
  const fetcher = options.fetchImplementation ?? fetch;
  const timeoutMs = options.timeoutMs ?? 10_000;

  if (!options.tokenEndpoint.startsWith("https://")) {
    throw new Error(
      "CSRF token endpoint must use HTTPS."
    );
  }

  let cachedToken: string | null = null;
  let pendingRequest: Promise<string> | null = null;

  async function getToken(): Promise<string> {
    if (cachedToken) {
      return cachedToken;
    }

    if (pendingRequest) {
      return pendingRequest;
    }

    pendingRequest = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(
        () => controller.abort(),
        timeoutMs
      );

      try {
        const response = await fetcher(options.tokenEndpoint, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          headers: {
            Accept: "application/json"
          },
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error("Unable to obtain CSRF protection token.");
        }

        const data =
          (await response.json()) as CsrfTokenResponse;

        if (
          typeof data.token !== "string" ||
          data.token.length < 16
        ) {
          throw new Error("The CSRF token response is invalid.");
        }

        cachedToken = data.token;
        return data.token;
      } finally {
        clearTimeout(timeout);
        pendingRequest = null;
      }
    })();

    return pendingRequest;
  }

  function clearToken(): void {
    cachedToken = null;
    pendingRequest = null;
  }

  async function getRequestHeaders(): Promise<
    Record<string, string>
  > {
    return {
      "X-CSRF-Token": await getToken()
    };
  }

  return {
    getToken,
    clearToken,
    getRequestHeaders
  };
}
