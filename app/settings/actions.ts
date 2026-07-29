"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/server";
import { requireUser } from "@/lib/dal";
import { dictionary, isLocale, LOCALE_COOKIE } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";
import {
  isTheme,
  isValidTimeZone,
  THEME_COOKIE,
  TZ_COOKIE,
  TZ_PINNED_COOKIE,
} from "@/lib/preferences";
import { deleteAccount } from "@/lib/queries";

const YEAR = 60 * 60 * 24 * 365;

/** Functional cookies only — no consent banner required, see /privacy. */
const COOKIE_OPTIONS = {
  path: "/",
  maxAge: YEAR,
  sameSite: "lax",
  httpOnly: false,
  secure: process.env.NODE_ENV === "production",
} as const;

export async function setThemeAction(formData: FormData): Promise<void> {
  // Preferences are not secrets, but this still must not be settable for
  // another user, and an unauthenticated POST has nothing to set.
  await requireUser();

  const theme = String(formData.get("theme") ?? "");
  if (!isTheme(theme)) return;

  (await cookies()).set(THEME_COOKIE, theme, COOKIE_OPTIONS);
  revalidatePath("/", "layout");
  redirect("/settings");
}

export async function setLocaleAction(formData: FormData): Promise<void> {
  await requireUser();

  const locale = String(formData.get("locale") ?? "");
  if (!isLocale(locale)) return;

  (await cookies()).set(LOCALE_COOKIE, locale, COOKIE_OPTIONS);
  revalidatePath("/", "layout");
  redirect("/settings");
}

export async function setTimeZoneAction(formData: FormData): Promise<void> {
  await requireUser();

  const zone = String(formData.get("timezone") ?? "");
  const store = await cookies();

  if (zone === "auto") {
    // Unpin and let TimeZoneSync write the device zone again on next load.
    store.delete(TZ_PINNED_COOKIE);
  } else if (isValidTimeZone(zone)) {
    store.set(TZ_COOKIE, zone, COOKIE_OPTIONS);
    store.set(TZ_PINNED_COOKIE, "1", COOKIE_OPTIONS);
  }

  revalidatePath("/", "layout");
  redirect("/settings");
}

export type DeleteAccountState = { error: string } | undefined;

/**
 * GDPR Article 17.
 *
 * Reauthentication first, then a single transactional delete — see
 * `deleteAccount` for why this does not go through the auth SDK. Nothing is
 * destroyed until the password checks out and the transaction commits.
 */
export async function deleteAccountAction(
  _prev: DeleteAccountState,
  formData: FormData,
): Promise<DeleteAccountState> {
  const user = await requireUser();
  const t = dictionary(await getLocale());

  if (String(formData.get("confirm") ?? "").trim() !== "DELETE") {
    return { error: t.errTypeDelete };
  }

  const password = String(formData.get("password") ?? "");
  if (!password) return { error: t.errPasswordRequired };
  if (!user.email) {
    return { error: t.errDeleteUnsupported };
  }

  // Deleting everything is irreversible, so prove it is really you. Neon's
  // delete-user endpoint is unavailable, so a sign-in is how we verify the
  // password without ever handling the hash ourselves.
  const { error: signInError } = await auth.signIn.email({
    email: user.email,
    password,
  });
  if (signInError) {
    return { error: t.errPasswordWrong };
  }

  try {
    await deleteAccount(user.id);
  } catch (error) {
    console.error("Account deletion failed", error);
    return { error: t.errDeleteFailed };
  }

  redirect("/");
}

export type ChangePasswordState =
  | { ok: true }
  | { error: string }
  | undefined;

/**
 * Changing a password revokes every other session: if the reason for changing
 * it is that someone else knows it, leaving their session alive defeats the
 * point.
 */
export async function changePasswordAction(
  _prev: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  await requireUser();
  const t = dictionary(await getLocale());

  const current = String(formData.get("current-password") ?? "");
  const next = String(formData.get("new-password") ?? "");
  const confirm = String(formData.get("confirm-password") ?? "");

  if (!current || !next) return { error: t.errCredentialsRequired };
  if (next.length < 8) return { error: t.errPasswordShort };
  if (next !== confirm) return { error: t.errPasswordsDontMatch };
  if (next === current) return { error: t.errPasswordSame };

  const { error } = await auth.changePassword({
    currentPassword: current,
    newPassword: next,
    revokeOtherSessions: true,
  });

  if (error) return { error: t.errCurrentPasswordWrong };

  return { ok: true };
}
