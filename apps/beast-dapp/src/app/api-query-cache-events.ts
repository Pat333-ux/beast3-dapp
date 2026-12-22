
/**
 * BEAST 3.0 — API Query Cache Events
 *
 * Defines a typed event system for observing cache activity.
 * Supports cache updates, retrievals, expiration, deletion,
 * and invalidation across BEAST 3.0 application modules.
 *
 * This event system is diagnostic. It is not an audit ledger.
 */

export type ApiCacheEventType =
  | "cache-hit"
  | "cache-miss"
  | "cache-set"
  | "cache-delete"
  | "cache-expired"
  | "cache-cleared"
  | "cache-invalidated";

export interface ApiCacheEvent {
  id: string;
  type: ApiCacheEventType;
  resource?: string;
  key?: string;
  timestamp: number;
  metadata?: Record<string, string | number | boolean>;
}

export type ApiCacheEventListener = (
  event: ApiCacheEvent
) => void;

export interface ApiCacheEventOptions {
  maximumListeners?: number;
  maximumHistory?: number;
}

export class ApiQueryCacheEvents {
  private readonly listeners = new Set<ApiCacheEventListener>();
  private readonly history: ApiCacheEvent[] = [];

  private readonly maximumListeners: number;
  private readonly maximumHistory: number;

  constructor(options: ApiCacheEventOptions = {}) {
    this.maximumListeners = Math.max(
      1,
      Math.floor(options.maximumListeners ?? 50)
    );

    this.maximumHistory = Math.max(
      0,
      Math.floor(options.maximumHistory ?? 100)
    );
  }

  subscribe(
    listener: ApiCacheEventListener
  ): () => void {
    if (this.listeners.size >= this.maximumListeners) {
      throw new Error("Maximum cache listeners reached.");
    }

    this.listeners.add(listener);

    return () => {
      this.unsubscribe(listener);
    };
  }

  unsubscribe(listener: ApiCacheEventListener): void {
    this.listeners.delete(listener);
  }

  emit(
    event: Omit<ApiCacheEvent, "id" | "timestamp">
  ): ApiCacheEvent {
    const completeEvent: ApiCacheEvent = {
      ...event,
      id: this.createEventId(),
      timestamp: Date.now()
    };

    if (this.maximumHistory > 0) {
      this.history.push(completeEvent);

      while (this.history.length > this.maximumHistory) {
        this.history.shift();
      }
    }

    for (const listener of this.listeners) {
      try {
        listener({ ...completeEvent });
      } catch {
        // A failing observer must not interrupt cache operations.
      }
    }

    return { ...completeEvent };
  }

  getHistory(): ApiCacheEvent[] {
    return this.history.map((event) => ({ ...event }));
  }

  clearHistory(): void {
    this.history.length = 0;
  }

  clearListeners(): void {
    this.listeners.clear();
  }

  get listenerCount(): number {
    return this.listeners.size;
  }

  private createEventId(): string {
    if (
      typeof globalThis.crypto !== "undefined" &&
      typeof globalThis.crypto.randomUUID === "function"
    ) {
      return globalThis.crypto.randomUUID();
    }

    return `cache-event-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`;
  }
}

export const apiQueryCacheEvents =
  new ApiQueryCacheEvents();
