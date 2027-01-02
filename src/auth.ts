import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { db } from "@/db/client";

export const signInConfigured = (): boolean =>
  process.env.AUTH_GOOGLE_ID !== undefined && process.env.AUTH_GOOGLE_SECRET !== undefined;

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  trustHost: true,
  providers: signInConfigured() ? [Google] : [],
  session: { strategy: "database" },
  pages: { signIn: "/account", error: "/account" },
  callbacks: {
    session({ session, user }) {
      session.user.id = user.id;
      return session;
    },
  },
});

export type CurrentUser = { id: string; name: string | null; email: string | null };

export async function currentUser(): Promise<CurrentUser | null> {
  const user = (await auth())?.user;
  if (user?.id === undefined) return null;
  return { id: user.id, name: user.name ?? null, email: user.email ?? null };
}
