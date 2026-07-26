"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/server";
import { requireUser } from "@/lib/dal";
import {
  isTheme,
  isValidTimeZone,
  THEME_COOKIE,
  TZ_COOKIE,
  TZ_PINNED_COOKIE,
} from "@/lib/preferences";
import { deleteAllEntries } from "@/lib/queries";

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
 * GDPR Article 17. Entries are removed first so the diary is gone even if the
 * account deletion fails; the account delete would cascade to them anyway.
 */
export async function deleteAccountAction(
  _prev: DeleteAccountState,
  formData: FormData,
): Promise<DeleteAccountState> {
  const user = await requireUser();

  if (String(formData.get("confirm") ?? "").trim() !== "DELETE") {
    return { error: "Type DELETE to confirm." };
  }

  await deleteAllEntries(user.id);

  const { error } = await auth.deleteUser();
  if (error) {
    return {
      error:
        "Your diary entries were deleted, but the account itself could not be removed. Please contact support.",
    };
  }

  redirect("/");
}
