const store = new Map<string, { count: number; expiresAt: number }>();

const WINDOW_MS = 60_000;
const LIMIT = 10;

export function assertWithinRateLimit(key: string) {
  const now = Date.now();
  const existing = store.get(key);

  if (!existing || existing.expiresAt <= now) {
    store.set(key, { count: 1, expiresAt: now + WINDOW_MS });
    return;
  }

  if (existing.count >= LIMIT) {
    throw new Error("Terlalu banyak percobaan login. Coba lagi dalam 1 menit.");
  }

  existing.count += 1;
  store.set(key, existing);
}
