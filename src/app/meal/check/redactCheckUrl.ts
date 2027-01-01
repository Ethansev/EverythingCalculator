export const CHECK_PATH = "/meal/check";

export function redactCheckUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.pathname !== CHECK_PATH) return url;
    parsed.search = "";
    return parsed.toString();
  } catch {
    return url;
  }
}
