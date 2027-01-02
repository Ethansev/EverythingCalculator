const WINDOW_MS = 60_000;
const MAX_KEYS = 10_000;
const hits = new Map<string, number[]>();

export function rateLimited(key: string, max = 20): boolean {
  const now = Date.now();
  if (hits.size > MAX_KEYS) {
    for (const [k, times] of hits) {
      if (now - (times.at(-1) ?? 0) >= WINDOW_MS) hits.delete(k);
    }
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  const over = recent.length >= max;
  if (!over) recent.push(now);
  hits.set(key, recent);
  return over;
}

export function clientKey(request: Request): string {
  const nearest = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return nearest === undefined || nearest === "" ? "local" : nearest;
}
