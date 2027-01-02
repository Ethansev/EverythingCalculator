import { currentUser } from "@/auth";
import { findInvite, isLinkedWith } from "@/db/friends";
import { isInviteToken } from "@/db/inviteToken";
import { inviteView } from "@/utils/friends/invite";
import type { InviteView } from "@/utils/friends/invite";

export async function loadInviteView(token: string): Promise<{ view: InviteView; viewerId: string | null }> {
  const [user, invite] = await Promise.all([currentUser(), isInviteToken(token) ? findInvite(token) : null]);
  const viewerId = user?.id ?? null;
  const alreadyLinkedWithOwner =
    invite !== null && viewerId !== null && (await isLinkedWith(invite.ownerId, viewerId));
  return { view: inviteView({ invite, viewerId, alreadyLinkedWithOwner }), viewerId };
}
