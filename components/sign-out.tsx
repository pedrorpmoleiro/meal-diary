import { signOutAction } from "@/app/auth/actions";

export function SignOut() {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
      >
        Sign out
      </button>
    </form>
  );
}
