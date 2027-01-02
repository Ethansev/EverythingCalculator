import { randomInt } from "node:crypto";

const ALPHABET = "abcdefghijkmnopqrstuvwxyz23456789";
const LENGTH = 8;
const CHECK_ID = /^[a-km-z2-9]{8}$/;

export function newCheckId(): string {
  return Array.from({ length: LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

export const isCheckId = (value: string): boolean => CHECK_ID.test(value);
