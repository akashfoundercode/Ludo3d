// Fair 1..6 roll (rejection sampling avoids modulo bias).
export function rollDie() {
  const buffer = new Uint8Array(1);
  do {
    globalThis.crypto.getRandomValues(buffer);
  } while (buffer[0] >= 252);
  return (buffer[0] % 6) + 1;
}

export function loadSetting(key, fallback) {
  try {
    const raw = localStorage.getItem(`ludo3d:${key}`);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveSetting(key, value) {
  try {
    localStorage.setItem(`ludo3d:${key}`, JSON.stringify(value));
  } catch {
    // Storage can be blocked (private mode); the game still works.
  }
}
