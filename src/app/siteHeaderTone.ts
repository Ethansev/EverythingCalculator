export type SiteHeaderTone = "hidden" | "backdrop" | "page";

export function siteHeaderTone(pathname: string): SiteHeaderTone {
  if (pathname.startsWith("/c/") || pathname.startsWith("/meal/check")) return "hidden";
  if (pathname.startsWith("/meal") || pathname.startsWith("/account")) return "backdrop";
  return "page";
}
