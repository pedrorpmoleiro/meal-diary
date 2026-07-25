import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/server";

export type CurrentUser = {
  id: string;
  name: string | null;
  email: string | null;
};

/**
 * The security boundary. Every page, server action and route handler that
 * touches diary data starts here — proxy.ts is only a convenience redirect,
 * and server actions are reachable by direct POST regardless of it.
 *
 * `cache` dedupes the call within a single render pass.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const { data: session } = await auth.getSession();
  const user = session?.user;
  if (!user?.id) return null;

  return {
    id: user.id,
    name: user.name ?? null,
    email: user.email ?? null,
  };
});

/** As above, but sends signed-out callers to the sign-in page. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  return user;
}

/**
 * The user's IANA timezone, written to a cookie on first load by
 * components/timezone-sync.tsx. Falls back to UTC so a missing or hostile
 * cookie can never throw.
 */
export const getTimeZone = cache(async (): Promise<string> => {
  const value = (await cookies()).get("tz")?.value;
  if (!value) return "UTC";
  try {
    // Throws RangeError on an invalid zone — cheapest way to validate.
    new Intl.DateTimeFormat("en-CA", { timeZone: value });
    return value;
  } catch {
    return "UTC";
  }
});
