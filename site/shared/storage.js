// Progress is kept only in this browser. Every key is prefixed with gg:v1:.
// If localStorage is missing, blocked or full, or a value is corrupt, the site
// keeps working: values that couldn't be saved are remembered in memory.

const PREFIX = 'gg:v1:';

/** The localStorage key that `key` is saved under. */
export const storageKey = key => PREFIX + key;

function defaultBacking() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function createStore(backing = defaultBacking()) {
  // Only what couldn't be saved. Everything else is read from localStorage
  // each time, so a page sees what another tab has saved since.
  const memory = new Map();
  return {
    get(key, fallback) {
      if (memory.has(key)) return structuredClone(memory.get(key));
      try {
        const raw = backing?.getItem(storageKey(key));
        return raw == null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      memory.set(key, structuredClone(value));
      try {
        if (!backing) return;
        backing.setItem(storageKey(key), JSON.stringify(value));
        memory.delete(key);
      } catch {
        // Not saved for next time; this visit still works from memory.
      }
    },
  };
}
