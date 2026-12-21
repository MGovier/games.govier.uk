// Progress is kept only in this browser. Every key is prefixed with gg:v1:.
// If localStorage is missing, blocked or full, or a value is corrupt, the site
// keeps working: values set this visit are remembered in memory.

const PREFIX = 'gg:v1:';

function defaultBacking() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function createStore(backing = defaultBacking()) {
  const memory = new Map();
  return {
    get(key, fallback) {
      if (memory.has(key)) return structuredClone(memory.get(key));
      try {
        const raw = backing?.getItem(PREFIX + key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      memory.set(key, structuredClone(value));
      try {
        backing?.setItem(PREFIX + key, JSON.stringify(value));
      } catch {
        // Not saved for next time; this visit still works from memory.
      }
    },
  };
}
