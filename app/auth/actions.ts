"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/server";
import { dictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";

export type AuthFormState = { error: string } | undefined;

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function signUpAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  const name = text(formData, "name");

  const t = dictionary(await getLocale());
  if (!email || !password) return { error: t.errCredentialsRequired };
  if (password.length < 8) return { error: t.errPasswordShort };

  const { error } = await auth.signUp.email({ email, password, name });
  if (error) return { error: error.message ?? t.errSignUp };

  redirect("/");
}

export async function signInAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");

  const t = dictionary(await getLocale());
  if (!email || !password) return { error: t.errCredentialsRequired };

  const { error } = await auth.signIn.email({ email, password });
  if (error) return { error: error.message ?? t.errSignIn };

  redirect("/");
}

/**
 * Cookies the Neon Auth SDK writes. The `__Secure-` prefix is unconditional in
 * the SDK, so these are the real names in production; a browser will simply
 * ignore a delete for a cookie that is not set.
 *
 * `.local.session_data` is the one that matters: it is a *signed cache* of the
 * session with a 5 minute TTL, read in preference to calling the auth server.
 * If it survives sign-out, `getSession()` keeps returning the old session and
 * the user stays signed in — landing back on the diary, still able to edit.
 */
const AUTH_COOKIES = [
  "__Secure-neon-auth.session_token",
  "__Secure-neon-auth.local.session_data",
  "__Secure-neon-auth.session_challange",
  // Non-prefixed variants, in case the SDK ever drops the prefix off HTTPS.
  "neon-auth.session_token",
  "neon-auth.local.session_data",
  "neon-auth.session_challange",
];

export async function signOutAction(): Promise<void> {
  /**
   * Order matters, and all three steps are needed.
   *
   * Deleting a cookie only works if the delete matches the attributes it was
   * set with; if it does not, the browser keeps replaying it and the user stays
   * signed in — which is exactly what was happening on mobile. So the session
   * is revoked *server-side* first, which makes a replayed cookie worthless
   * even when the delete misses.
   */
  try {
    await auth.revokeSessions();
  } catch (error) {
    console.error("revokeSessions failed", error);
  }

  try {
    await auth.signOut();
  } catch (error) {
    console.error("signOut failed; clearing cookies anyway", error);
  }

  const store = await cookies();
  const names = new Set([
    ...AUTH_COOKIES,
    // Anything else the SDK set, rather than trusting the list above to stay
    // complete across SDK versions.
    ...store
      .getAll()
      .map((c) => c.name)
      .filter((name) => name.includes("neon-auth")),
  ]);

  for (const name of names) {
    // Delete at the paths a session cookie could plausibly have been scoped
    // to. A delete only clears the cookie when the path matches.
    store.delete(name);
    store.set(name, "", { path: "/", maxAge: 0 });
    store.set(name, "", { path: "/api/auth", maxAge: 0 });
  }

  redirect("/");
}
