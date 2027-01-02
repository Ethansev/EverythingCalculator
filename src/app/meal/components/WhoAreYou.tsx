"use client";

import Link from "next/link";
import { rememberPerson } from "../../c/rememberedPerson";

export type PersonOption = { id: string; name: string; href: string };

export function WhoAreYou({
  people,
  rememberPath,
}: {
  people: PersonOption[];
  rememberPath: string | null;
}) {
  return (
    <nav aria-label="Which one are you?" className="mt-6">
      <p className="text-base text-stone-600">Which one are you?</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {people.map((person) => (
          <li key={person.id}>
            <Link
              href={person.href}
              onClick={() => rememberPath !== null && rememberPerson(rememberPath, person.id)}
              className="flex h-11 items-center rounded-md border border-stone-300 px-4 text-base font-medium text-stone-900 hover:bg-stone-100"
            >
              {person.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
