import { isAllowedAuthPath } from "@/lib/auth/api-allowlist";
import { auth } from "@/lib/auth/server";

/**
 * Neon Auth's API handler, deliberately narrowed.
 *
 * The catch-all forwards whatever path it is given to the auth server, which
 * exposes roughly forty endpoints. Ceia needs almost none of them: sign-in,
 * sign-up, sign-out and session reads all happen in Server Actions using the
 * server SDK, which talks to Neon directly and never passes through this route.
 * `lib/auth/client.ts` exists but is unused.
 *
 * Leaving the whole surface open had two concrete costs:
 *
 * 1. `get-session` and `list-sessions` return session tokens in plaintext to
 *    any script on the page, which defeats the point of an httpOnly cookie —
 *    one XSS would become a durable account takeover.
 * 2. `sign-up/email` answers "USER_ALREADY_EXISTS" for a registered address
 *    and 200 for a new one, so it is a user-enumeration oracle for anybody
 *    with a list of email addresses.
 *
 * Neither endpoint is used by this app, so neither is reachable through it.
 *
 * If you wire up social sign-in, add `sign-in/social` to the allowlist in
 * lib/auth/api-allowlist.ts.
 * If you move auth to the client SDK, this allowlist has to grow to match —
 * prefer keeping auth in Server Actions.
 */
const handler = auth.handler();

type Context = { params: Promise<{ path: string[] }> };

/** 404 rather than 403: no reason to confirm which endpoints exist. */
const notFound = () => new Response(null, { status: 404 });

export async function GET(request: Request, context: Context) {
  const { path } = await context.params;
  if (!isAllowedAuthPath(path)) return notFound();
  return handler.GET(request, context);
}

export async function POST(request: Request, context: Context) {
  const { path } = await context.params;
  if (!isAllowedAuthPath(path)) return notFound();
  return handler.POST(request, context);
}
