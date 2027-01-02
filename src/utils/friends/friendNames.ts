export const MAX_FRIENDS = 50;
const MAX_NAME_LENGTH = 40;

export function cleanFriendName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const name = raw.trim().replace(/\s+/g, " ");
  return name.length === 0 || name.length > MAX_NAME_LENGTH ? null : name;
}

export const friendKey = (name: string) => name.trim().toLowerCase();

export type Friend = { name: string; phone: string | null };

export function friendsToOffer(friends: Friend[], namesOnCheck: string[]): Friend[] {
  const taken = new Set(namesOnCheck.map(friendKey));
  return friends.filter((friend) => !taken.has(friendKey(friend.name)));
}

export function phonesByPerson(
  people: { id: string; name: string }[],
  friends: Friend[]
): Record<string, string> {
  const phones: Record<string, string> = {};
  for (const person of people) {
    const phone = friends.find((friend) => friendKey(friend.name) === friendKey(person.name))?.phone ?? null;
    if (phone !== null) phones[person.id] = phone;
  }
  return phones;
}
