import { firstName } from "@/utils/payments/firstName";

export type Invite = {
  ownerId: string;
  ownerName: string | null;
  friendName: string;
  linkedUserId: string | null;
};

export type InviteView =
  | { kind: "missing" }
  | { kind: "signedOut"; owner: string; friendName: string }
  | { kind: "own"; friendName: string }
  | { kind: "offer"; owner: string; friendName: string }
  | { kind: "linked"; owner: string }
  | { kind: "taken" };

export function inviteView(input: {
  invite: Invite | null;
  viewerId: string | null;
  alreadyLinkedWithOwner: boolean;
}): InviteView {
  const { invite, viewerId, alreadyLinkedWithOwner } = input;
  if (invite === null) return { kind: "missing" };
  const owner = firstName(invite.ownerName) ?? "Your friend";
  const { friendName } = invite;
  if (viewerId === null) return { kind: "signedOut", owner, friendName };
  if (viewerId === invite.ownerId) return { kind: "own", friendName };
  if (invite.linkedUserId === viewerId || alreadyLinkedWithOwner) return { kind: "linked", owner };
  if (invite.linkedUserId !== null) return { kind: "taken" };
  return { kind: "offer", owner, friendName };
}
