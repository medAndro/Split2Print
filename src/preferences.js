const key = 'split2print.preferences';

export function readPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  } catch {
    return {};
  }
}

export function savePreferences(changes) {
  try {
    localStorage.setItem(key, JSON.stringify({ ...readPreferences(), ...changes }));
  } catch {
    // The editor remains usable when browser storage is unavailable.
  }
}
