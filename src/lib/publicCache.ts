/**
 * Small IndexedDB cache for public, non-sensitive catalogue data.
 * Cache failures are deliberately non-fatal: the provider remains the source of truth.
 */

const DATABASE_NAME = 'doba-public-cache';
const DATABASE_VERSION = 1;
const STORE_NAME = 'entries';

interface CacheEntry<T> {
  key: string;
  value: T;
  savedAt: number;
}

const memoryFallback = new Map<string, CacheEntry<unknown>>();
let databasePromise: Promise<IDBDatabase | null> | null = null;

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  databasePromise ??= new Promise((resolve) => {
    try {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return databasePromise;
}

export async function readPublicCache<T>(key: string): Promise<CacheEntry<T> | null> {
  const database = await openDatabase();
  if (!database) return (memoryFallback.get(key) as CacheEntry<T> | undefined) ?? null;

  return new Promise((resolve) => {
    try {
      const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(key);
      request.onsuccess = () => resolve((request.result as CacheEntry<T> | undefined) ?? null);
      request.onerror = () => resolve((memoryFallback.get(key) as CacheEntry<T> | undefined) ?? null);
    } catch {
      resolve((memoryFallback.get(key) as CacheEntry<T> | undefined) ?? null);
    }
  });
}

export async function writePublicCache<T>(key: string, value: T): Promise<void> {
  const entry: CacheEntry<T> = { key, value, savedAt: Date.now() };
  memoryFallback.set(key, entry);
  const database = await openDatabase();
  if (!database) return;

  await new Promise<void>((resolve) => {
    try {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put(entry);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => resolve();
      transaction.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function deletePublicCache(key: string): Promise<void> {
  memoryFallback.delete(key);
  const database = await openDatabase();
  if (!database) return;

  await new Promise<void>((resolve) => {
    try {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).delete(key);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => resolve();
      transaction.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}
