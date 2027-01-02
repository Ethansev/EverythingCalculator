import { isInviteToken } from "@/db/inviteToken";

const INVITE_PREFIX = "/invite/";

export function signInRedirect(from: unknown): string {
  if (from === "/meal") return "/account?from=/meal";
  if (typeof from === "string" && from.startsWith(INVITE_PREFIX) && isInviteToken(from.slice(INVITE_PREFIX.length))) {
    return from;
  }
  return "/account";
}
