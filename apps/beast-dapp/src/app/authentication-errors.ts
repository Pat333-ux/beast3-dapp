
export type AuthenticationErrorCode =
  | "INVALID_CREDENTIALS"
  | "AUTHENTICATION_FAILED"
  | "IDENTITY_UNAVAILABLE"
  | "SESSION_CREATION_FAILED"
  | "SESSION_EXPIRED"
  | "SESSION_REVOKED"
  | "ACCOUNT_LOCKED"
  | "ACCOUNT_DISABLED"
  | "MFA_REQUIRED"
  | "MFA_INVALID"
  | "PROVIDER_UNAVAILABLE"
  | "RATE_LIMITED"
  | "UNAUTHORIZED"
  | "INTERNAL_ERROR";

export interface AuthenticationErrorDefinition {
  code: AuthenticationErrorCode;
  message: string;
  httpStatus: number;
  retryable: boolean;
}

export const AUTHENTICATION_ERRORS: Record<
  AuthenticationErrorCode,
  AuthenticationErrorDefinition
> = {
  INVALID_CREDENTIALS: {
    code: "INVALID_CREDENTIALS",
    message: "The supplied credentials could not be verified.",
    httpStatus: 401,
    retryable: false,
  },

  AUTHENTICATION_FAILED: {
    code: "AUTHENTICATION_FAILED",
    message: "Authentication could not be completed.",
    httpStatus: 401,
    retryable: true,
  },

  IDENTITY_UNAVAILABLE: {
    code: "IDENTITY_UNAVAILABLE",
    message: "The authenticated identity is unavailable.",
    httpStatus: 401,
    retryable: false,
  },

  SESSION_CREATION_FAILED: {
    code: "SESSION_CREATION_FAILED",
    message: "A secure application session could not be established.",
    httpStatus: 500,
    retryable: true,
  },

  SESSION_EXPIRED: {
    code: "SESSION_EXPIRED",
    message: "Your session has expired. Please authenticate again.",
    httpStatus: 401,
    retryable: true,
  },

  SESSION_REVOKED: {
    code: "SESSION_REVOKED",
    message: "This session is no longer authorized.",
    httpStatus: 401,
    retryable: false,
  },

  ACCOUNT_LOCKED: {
    code: "ACCOUNT_LOCKED",
    message: "Account access is temporarily restricted.",
    httpStatus: 423,
    retryable: false,
  },

  ACCOUNT_DISABLED: {
    code: "ACCOUNT_DISABLED",
    message: "This account is not currently enabled.",
    httpStatus: 403,
    retryable: false,
  },

  MFA_REQUIRED: {
    code: "MFA_REQUIRED",
    message: "Additional identity verification is required.",
    httpStatus: 401,
    retryable: true,
  },

  MFA_INVALID: {
    code: "MFA_INVALID",
    message: "Additional identity verification could not be confirmed.",
    httpStatus: 401,
    retryable: false,
  },

  PROVIDER_UNAVAILABLE: {
    code: "PROVIDER_UNAVAILABLE",
    message: "The authentication service is temporarily unavailable.",
    httpStatus: 503,
    retryable: true,
  },

  RATE_LIMITED: {
    code: "RATE_LIMITED",
    message: "Too many authentication requests. Please try again later.",
    httpStatus: 429,
    retryable: true,
  },

  UNAUTHORIZED: {
    code: "UNAUTHORIZED",
    message: "You are not authorized to perform this operation.",
    httpStatus: 403,
    retryable: false,
  },

  INTERNAL_ERROR: {
    code: "INTERNAL_ERROR",
    message: "An unexpected authentication error occurred.",
    httpStatus: 500,
    retryable: false,
  },
};

export class AuthenticationException extends Error {
  public readonly code: AuthenticationErrorCode;
  public readonly httpStatus: number;
  public readonly retryable: boolean;

  constructor(code: AuthenticationErrorCode) {
    const definition = AUTHENTICATION_ERRORS[code];

    super(definition.message);

    this.name = "AuthenticationException";
    this.code = definition.code;
    this.httpStatus = definition.httpStatus;
    this.retryable = definition.retryable;

    Object.setPrototypeOf(this, AuthenticationException.prototype);
  }
}

export function getAuthenticationError(
  code: AuthenticationErrorCode
): AuthenticationErrorDefinition {
  return AUTHENTICATION_ERRORS[code];
}

export function isRetryableAuthenticationError(
  code: AuthenticationErrorCode
): boolean {
  return AUTHENTICATION_ERRORS[code].retryable;
}

export function normalizeAuthenticationError(
  error: unknown
): AuthenticationErrorDefinition {
  if (error instanceof AuthenticationException) {
    return getAuthenticationError(error.code);
  }

  return getAuthenticationError("INTERNAL_ERROR");
}
