
export type ServiceHealthStatus =
  | "healthy"
  | "degraded"
  | "unavailable"
  | "unknown";

export interface ServiceHealthResult {
  service: string;
  status: ServiceHealthStatus;
  checkedAt: string;
  responseTimeMs?: number;
  message?: string;
}

export interface ApiHealthCheckOptions {
  healthEndpoint: string;
  timeoutMs?: number;
  fetchImplementation?: typeof fetch;
}

export interface SystemHealthReport {
  overallStatus: ServiceHealthStatus;
  checkedAt: string;
  services: ServiceHealthResult[];
}

export function createApiHealthCheck(
  options: ApiHealthCheckOptions
) {
  const fetcher = options.fetchImplementation ?? fetch;
  const timeoutMs = options.timeoutMs ?? 5_000;

  if (!options.healthEndpoint.startsWith("https://")) {
    throw new Error("Health endpoint must use HTTPS.");
  }

  async function checkService(
    service: string,
    endpoint: string
  ): Promise<ServiceHealthResult> {
    const startedAt = Date.now();
    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      timeoutMs
    );

    try {
      const response = await fetcher(endpoint, {
        method: "GET",
        headers: {
          Accept: "application/json"
        },
        credentials: "omit",
        cache: "no-store",
        signal: controller.signal
      });

      const responseTimeMs = Date.now() - startedAt;

      if (!response.ok) {
        return {
          service,
          status: "unavailable",
          checkedAt: new Date().toISOString(),
          responseTimeMs,
          message: `Health endpoint returned HTTP ${response.status}.`
        };
      }

      const payload: unknown = await response.json();

      if (
        typeof payload !== "object" ||
        payload === null ||
        !("status" in payload)
      ) {
        return {
          service,
          status: "unknown",
          checkedAt: new Date().toISOString(),
          responseTimeMs,
          message: "Health response format was not recognized."
        };
      }

      const reportedStatus = (
        payload as { status: unknown }
      ).status;

      const validStatuses: ServiceHealthStatus[] = [
        "healthy",
        "degraded",
        "unavailable"
      ];

      if (
        typeof reportedStatus !== "string" ||
        !validStatuses.includes(
          reportedStatus as ServiceHealthStatus
        )
      ) {
        return {
          service,
          status: "unknown",
          checkedAt: new Date().toISOString(),
          responseTimeMs,
          message: "Service returned an unsupported health status."
        };
      }

      return {
        service,
        status: reportedStatus as ServiceHealthStatus,
        checkedAt: new Date().toISOString(),
        responseTimeMs
      };
    } catch {
      return {
        service,
        status: "unavailable",
        checkedAt: new Date().toISOString(),
        responseTimeMs: Date.now() - startedAt,
        message: "The health endpoint could not be reached."
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  function summarize(
    services: ServiceHealthResult[]
  ): SystemHealthReport {
    const statuses = services.map((service) => service.status);

    let overallStatus: ServiceHealthStatus = "healthy";

    if (statuses.length === 0) {
      overallStatus = "unknown";
    } else if (statuses.includes("unavailable")) {
      overallStatus = "unavailable";
    } else if (
      statuses.includes("degraded") ||
      statuses.includes("unknown")
    ) {
      overallStatus = "degraded";
    }

    return {
      overallStatus,
      checkedAt: new Date().toISOString(),
      services
    };
  }

  return {
    checkService,
    summarize
  };
}
