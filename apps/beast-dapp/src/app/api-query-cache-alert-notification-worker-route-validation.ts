import type {
  NotificationWorkerRouteRequest,
} from "./api-query-cache-alert-notification-worker-routes";

export interface NotificationWorkerRouteValidationResult {
  valid: boolean;
  request?: NotificationWorkerRouteRequest;
  errors: string[];
}

export class CacheAlertNotificationWorkerRouteValidation {
  validate(
    input: unknown
  ): NotificationWorkerRouteValidationResult {
    const errors: string[] = [];

    if (
      typeof input !== "object" ||
      input === null ||
      Array.isArray(input)
    ) {
      return {
        valid: false,
        errors: ["Request must be an object."],
      };
    }

    const candidate = input as Record<string, unknown>;

    if (
      typeof candidate.principal !== "object" ||
      candidate.principal === null ||
      Array.isArray(candidate.principal)
    ) {
      errors.push("A valid principal object is required.");
    } else {
      const principal = candidate.principal as Record<
        string,
        unknown
      >;

      if (
        typeof principal.subjectId !== "string" ||
        principal.subjectId.trim().length === 0
      ) {
        errors.push("Principal subject identifier is required.");
      }

      if (typeof principal.authenticated !== "boolean") {
        errors.push("Principal authentication state is required.");
      }

      if (
        !Array.isArray(principal.permissions) ||
        !principal.permissions.every(
          (permission) => typeof permission === "string"
        )
      ) {
        errors.push("Principal permissions must be a string array.");
      }

      if (
        !Array.isArray(principal.roles) ||
        !principal.roles.every(
          (role) => typeof role === "string"
        )
      ) {
        errors.push("Principal roles must be a string array.");
      }
    }

    if (
      candidate.correlationId !== undefined &&
      (
        typeof candidate.correlationId !== "string" ||
        candidate.correlationId.length > 128
      )
    ) {
      errors.push("Correlation identifier must be a string of at most 128 characters.");
    }

    if (errors.length > 0) {
      return {
        valid: false,
        errors,
      };
    }

    return {
      valid: true,
      request: candidate as unknown as NotificationWorkerRouteRequest,
      errors: [],
    };
  }
}
