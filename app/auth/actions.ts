"use server";

import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/server";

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

  if (!email || !password) return { error: "Email and password are required." };
  if (password.length < 8) {
    return { error: "Use at least 8 characters for your password." };
  }

  const { error } = await auth.signUp.email({ email, password, name });
  if (error) return { error: error.message ?? "Could not create that account." };

  redirect("/");
}

export async function signInAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Email and password are required." };

  const { error } = await auth.signIn.email({ email, password });
  if (error) return { error: error.message ?? "That email and password don't match." };

  redirect("/");
}

export async function signOutAction(): Promise<void> {
  await auth.signOut();
  redirect("/");
}
