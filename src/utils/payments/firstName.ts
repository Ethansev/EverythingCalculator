export const firstName = (name: string | null): string | null =>
  name?.trim().split(/\s+/)[0] || null;
