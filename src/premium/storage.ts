import AsyncStorage from '@react-native-async-storage/async-storage';

// A tiny key/value abstraction so the entitlement layer doesn't bind directly
// to AsyncStorage. This keeps the purchase logic unit-testable (inject an
// in-memory store) and leaves room to swap the backend later.
export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

/** Persistent device storage used by the app at runtime. */
export const asyncStorageStore: KeyValueStore = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
};

/** Volatile store handy for tests and previews. */
export const createMemoryStore = (): KeyValueStore => {
  const map = new Map<string, string>();
  return {
    getItem: async (key) => (map.has(key) ? map.get(key)! : null),
    setItem: async (key, value) => {
      map.set(key, value);
    },
    removeItem: async (key) => {
      map.delete(key);
    },
  };
};
