export const MAX_FRIENDS = 50;
const MAX_NAME_LENGTH = 40;

export function cleanFriendName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const name = raw.trim().replace(/\s+/g, " ");
  return name.length === 0 || name.length > MAX_NAME_LENGTH ? null : name;
}

const key = (name: string) => name.trim().toLowerCase();

export function friendsToOffer(friends: string[], namesOnCheck: string[]): string[] {
  const taken = new Set(namesOnCheck.map(key));
  return friends.filter((friend) => !taken.has(key(friend)));
}
