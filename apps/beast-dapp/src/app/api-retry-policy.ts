
export interface RetryPolicyOptions {
  maxAttempts?: number;
  initialDelayMs?: number;
  maximumDelayMs?: number;
  backoffMultiplier?: number;
  jitterFactor?: number;
}

export interface RetryContext {
  attempt: number;
  maximumAttempts: number;
  delayMs: number;
}

export type RetryCondition = (
  error: unknown,
  attempt: number
) => boolean;

export class RetryExhaustedError extends Error {
  constructor(
    message: string,
    public readonly attempts: number,
    public readonly lastError: unknown
  ) {
    super(message);
    this.name = "RetryExhaustedError";
  }
}

const DEFAULT_OPTIONS: Required<RetryPolicyOptions> = {
  maxAttempts: 3,
  initialDelayMs: 500,
  maximumDelayMs: 10_000,
  backoffMultiplier: 2,
  jitterFactor: 0.2
};

function calculateDelay(
  attempt: number,
  options: Required<RetryPolicyOptions>
): number {
  const exponentialDelay = Math.min(
    options.initialDelayMs *
      Math.pow(options.backoffMultiplier, attempt - 1),
    options.maximumDelayMs
  );

  const jitter =
    exponentialDelay *
    options.jitterFactor *
    Math.random();

  return Math.min(
    exponentialDelay + jitter,
    options.maximumDelayMs
  );
}

function wait(delayMs: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, delayMs);
  });
}

export function createRetryPolicy(
  overrides: RetryPolicyOptions = {}
) {
  const options = {
    ...DEFAULT_OPTIONS,
    ...overrides
  };

  if (
    !Number.isInteger(options.maxAttempts) ||
    options.maxAttempts < 1 ||
    options.initialDelayMs < 0 ||
    options.maximumDelayMs < options.initialDelayMs ||
    options.backoffMultiplier < 1 ||
    options.jitterFactor < 0 ||
    options.jitterFactor > 1
  ) {
    throw new Error("Invalid retry policy configuration.");
  }

  return {
    async execute<T>(
      operation: (context: RetryContext) => Promise<T>,
      shouldRetry: RetryCondition
    ): Promise<T> {
      let lastError: unknown;

      for (
        let attempt = 1;
        attempt <= options.maxAttempts;
        attempt += 1
      ) {
        const delayMs =
          attempt === 1
            ? 0
            : calculateDelay(attempt - 1, options);

        try {
          return await operation({
            attempt,
            maximumAttempts: options.maxAttempts,
            delayMs
          });
        } catch (error) {
          lastError = error;

          if (
            attempt >= options.maxAttempts ||
            !shouldRetry(error, attempt)
          ) {
            break;
          }

          await wait(
            calculateDelay(attempt, options)
          );
        }
      }

      throw new RetryExhaustedError(
        "The operation could not be completed after the permitted attempts.",
        options.maxAttempts,
        lastError
      );
    }
  };
}
