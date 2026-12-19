type CacheEntry<T> = {
  data: T;
  updatedAt: number;
};

type Listener = () => void;

export const DEFAULT_STALE_TIME = 30_000;

const store = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();
const listeners = new Map<string, Set<Listener>>();

function notify(key: string) {
  const subs = listeners.get(key);
  if (!subs) {
    return;
  }
  for (const listener of subs) {
    listener();
  }
}

export function getCached<T>(key: string): T | undefined {
  const entry = store.get(key);
  return entry ? (entry.data as T) : undefined;
}

export function isCacheFresh(
  key: string,
  staleTime = DEFAULT_STALE_TIME
): boolean {
  const entry = store.get(key);
  if (!entry || entry.updatedAt === 0) {
    return false;
  }
  return Date.now() - entry.updatedAt < staleTime;
}

export function setCached<T>(key: string, data: T): void {
  store.set(key, { data, updatedAt: Date.now() });
  notify(key);
}

export function removeCache(keyOrPrefix: string): void {
  if (keyOrPrefix.endsWith(':')) {
    for (const key of store.keys()) {
      if (key.startsWith(keyOrPrefix)) {
        store.delete(key);
      }
    }
    return;
  }
  store.delete(keyOrPrefix);
}

/**
 * Marks cached entries stale without dropping their data, so screens stay
 * populated without flashing a loading state and refresh on next focus.
 */
export function invalidateCache(keyOrPrefix: string): void {
  const isPrefix = keyOrPrefix.endsWith(':');
  for (const [key, entry] of store.entries()) {
    if (isPrefix ? key.startsWith(keyOrPrefix) : key === keyOrPrefix) {
      entry.updatedAt = 0;
    }
  }
  for (const key of inFlight.keys()) {
    if (isPrefix ? key.startsWith(keyOrPrefix) : key === keyOrPrefix) {
      inFlight.delete(key);
    }
  }
}

export function subscribeCache(key: string, listener: Listener): () => void {
  let subs = listeners.get(key);
  if (!subs) {
    subs = new Set();
    listeners.set(key, subs);
  }
  subs.add(listener);
  return () => {
    subs?.delete(listener);
    if (subs && subs.size === 0) {
      listeners.delete(key);
    }
  };
}

export function dedupeFetch<T>(
  key: string,
  fetcher: () => Promise<T>
): Promise<T> {
  const existing = inFlight.get(key);
  if (existing) {
    return existing as Promise<T>;
  }
  const promise = fetcher().finally(() => {
    if (inFlight.get(key) === promise) {
      inFlight.delete(key);
    }
  });
  inFlight.set(key, promise);
  return promise;
}

export function clearCache(): void {
  store.clear();
  inFlight.clear();
}
