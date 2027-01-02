export const REMEMBERED_PERSON_COOKIE = "check-person";

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

export const rememberPersonCookie = (path: string, personId: string): string =>
  `${REMEMBERED_PERSON_COOKIE}=${encodeURIComponent(personId)}; Path=${path}; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax`;

export function rememberPerson(path: string, personId: string) {
  document.cookie = rememberPersonCookie(path, personId);
}
