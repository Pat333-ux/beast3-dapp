
export interface IdempotencyRecord<T> {
  key: string;
  status: "processing" | "completed" | "failed";
  result?: T;
  createdAt: number;
  expiresAt: number;
}

export interface IdempotencyStore<T> {
  get(key: string): Promise<IdempotencyRecord<T> | null>;
  create(record: IdempotencyRecord<T>): Promise<boolean>;
  update(
    key: string,
    record: IdempotencyRecord<T>
  ): Promise<void>;
}

export interface IdempotencyOptions {
  retentionMs?: number;
}

export class IdempotencyConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IdempotencyConflictError";
  }
}

export class InMemoryIdempotencyStore<T>
  implements IdempotencyStore<T>
{
  private readonly records = new Map<
    string,
    IdempotencyRecord<T>
  >();

  async get(key: string): Promise<IdempotencyRecord<T> | null> {
    const record = this.records.get(key);

    if (!record) {
      return null;
    }

    if (record.expiresAt <= Date.now()) {
      this.records.delete(key);
      return null;
    }

    return { ...record };
  }

  async create(record: IdempotencyRecord<T>): Promise<boolean> {
    const existing = await this.get(record.key);

    if (existing) {
      return false;
    }

    this.records.set(record.key, { ...record });
    return true;
  }

  async update(
    key: string,
    record: IdempotencyRecord<T>
  ): Promise<void> {
    if (!this.records.has(key)) {
      throw new Error("Idempotency record does not exist.");
    }

    this.records.set(key, { ...record });
  }
}

export function createIdempotencyService<T>(
  store: IdempotencyStore<T>,
  options: IdempotencyOptions = {}
) {
  const retentionMs = options.retentionMs ?? 24 * 60 * 60 * 1000;

  if (retentionMs <= 0) {
    throw new Error("Idempotency retention must be positive.");
  }

  return {
    async execute(
      key: string,
      operation: () => Promise<T>
    ): Promise<T> {
      if (!key.trim() || key.length > 200) {
        throw new IdempotencyConflictError(
          "A valid idempotency key is required."
        );
      }

      const existing = await store.get(key);

      if (existing) {
        if (existing.status === "completed") {
          return existing.result as T;
        }

        if (existing.status === "processing") {
          throw new IdempotencyConflictError(
            "An operation with this key is already processing."
          );
        }

        throw new IdempotencyConflictError(
          "The previous operation failed. Use a new key."
        );
      }

      const now = Date.now();

      const record: IdempotencyRecord<T> = {
        key,
        status: "processing",
        createdAt: now,
        expiresAt: now + retentionMs
      };

      const created = await store.create(record);

      if (!created) {
        throw new IdempotencyConflictError(
          "An operation with this key already exists."
        );
      }

      try {
        const result = await operation();

        await store.update(key, {
          ...record,
          status: "completed",
          result
        });

        return result;
      } catch (error) {
        await store.update(key, {
          ...record,
          status: "failed"
        });

        throw error;
      }
    }
  };
}
