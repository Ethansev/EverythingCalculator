import { randomInt } from "node:crypto";

const ALPHABET = "abcdefghijkmnopqrstuvwxyz23456789";
const LENGTH = 16;
const INVITE_TOKEN = /^[a-z0-9]{16,32}$/;

export function newInviteToken(): string {
  return Array.from({ length: LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

export const isInviteToken = (value: string): boolean => INVITE_TOKEN.test(value);
