
export interface ValidationIssue {
  field: string;
  message: string;
}

export interface ValidationResult<T> {
  valid: boolean;
  value?: T;
  issues: ValidationIssue[];
}

export type Validator<T> = (
  input: unknown
) => ValidationResult<T>;

export function createValidationResult<T>(
  value: T
): ValidationResult<T> {
  return {
    valid: true,
    value,
    issues: []
  };
}

export function createValidationFailure<T = never>(
  issues: ValidationIssue[]
): ValidationResult<T> {
  return {
    valid: false,
    issues
  };
}

export function validateRequiredString(
  input: unknown,
  field: string,
  minimumLength = 1,
  maximumLength = 500
): ValidationResult<string> {
  if (typeof input !== "string") {
    return createValidationFailure([
      { field, message: "A text value is required." }
    ]);
  }

  const value = input.trim();

  if (value.length < minimumLength) {
    return createValidationFailure([
      { field, message: `Must contain at least ${minimumLength} characters.` }
    ]);
  }

  if (value.length > maximumLength) {
    return createValidationFailure([
      { field, message: `Must not exceed ${maximumLength} characters.` }
    ]);
  }

  return createValidationResult(value);
}

export function validateEmail(
  input: unknown,
  field = "email"
): ValidationResult<string> {
  const result = validateRequiredString(
    input,
    field,
    3,
    254
  );

  if (!result.valid || !result.value) {
    return result;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(result.value)) {
    return createValidationFailure([
      { field, message: "Enter a valid email address." }
    ]);
  }

  return result;
}

export function validateEnum<T extends string>(
  input: unknown,
  allowedValues: readonly T[],
  field: string
): ValidationResult<T> {
  if (
    typeof input !== "string" ||
    !allowedValues.includes(input as T)
  ) {
    return createValidationFailure([
      { field, message: "The selected value is not permitted." }
    ]);
  }

  return createValidationResult(input as T);
}

export function validateObject(
  input: unknown,
  field = "request"
): ValidationResult<Record<string, unknown>> {
  if (
    typeof input !== "object" ||
    input === null ||
    Array.isArray(input)
  ) {
    return createValidationFailure([
      { field, message: "A valid object is required." }
    ]);
  }

  return createValidationResult(
    input as Record<string, unknown>
  );
}

export function combineValidationResults<T>(
  results: ValidationResult<unknown>[],
  value: T
): ValidationResult<T> {
  const issues = results.flatMap((result) => result.issues);

  if (issues.length > 0) {
    return createValidationFailure<T>(issues);
  }

  return createValidationResult(value);
}
