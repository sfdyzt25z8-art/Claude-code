/**
 * Centralized localStorage access. Every read/write in the app goes through
 * here so storage errors (quota exceeded, corrupted JSON, private-browsing
 * restrictions) are handled in one place instead of scattered try/catches.
 */

const isStorageAvailable = (() => {
  try {
    const testKey = '__reality_quest_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
})();

export function isPersistenceAvailable(): boolean {
  return isStorageAvailable;
}

/** A minimal Storage-compatible adapter for zustand's persist middleware,
 * routed through error-handled helpers so a full/blocked storage never crashes the app. */
export const zustandStorageAdapter = {
  getItem: (name: string): string | null => {
    if (!isStorageAvailable) return null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    if (!isStorageAvailable) return;
    try {
      window.localStorage.setItem(name, value);
    } catch (error) {
      console.warn(`[storage] Failed to persist "${name}". Changes may not be saved.`, error);
    }
  },
  removeItem: (name: string): void => {
    if (!isStorageAvailable) return;
    try {
      window.localStorage.removeItem(name);
    } catch (error) {
      console.warn(`[storage] Failed to remove "${name}".`, error);
    }
  },
};
