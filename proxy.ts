import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/lib/auth/server";

/**
 * Next.js 16 renamed the `middleware` file convention to `proxy`.
 *
 * Two jobs here:
 *
 * 1. Emit a per-request Content Security Policy with a fresh nonce. Next picks
 *    the nonce out of this header and stamps it onto its own bootstrap
 *    scripts, which is what lets script-src drop 'unsafe-inline'.
 * 2. Optimistically redirect signed-out visitors away from the diary. This is
 *    NOT the security boundary — `requireUser()` in lib/dal.ts is, and it runs
 *    on every page and every server action.
 */
const gate = auth.middleware({ loginUrl: "/auth/sign-in" });

const PROTECTED = /^\/(day|week)(\/|$)/;

function buildCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV !== "production";

  return [
    "default-src 'self'",
    // 'strict-dynamic' lets the nonced bootstrap load the rest of the bundle,
    // so no script origin needs to be trusted wholesale.
    // React uses eval in development to rebuild server stack traces.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // style-src keeps 'unsafe-inline': the meridian colours the slot dots with
    // inline style attributes, and a nonce cannot authorise a style attribute
    // (only a <style> element). This is a far smaller risk than allowing
    // inline script, which is now gone.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    // All auth traffic is proxied through our own /api/auth route.
    `connect-src 'self'${isDev ? " ws: http://localhost:*" : ""}`,
    "form-action 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "object-src 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export async function proxy(request: NextRequest) {
  const nonce = crypto.randomUUID().replaceAll("-", "");
  const csp = buildCsp(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  // Server Actions POST to the page's own URL. Redirecting one would send the
  // mutation to the sign-in page (a 307 preserves the method) and the client
  // would get HTML where it expected an action result. Actions guard
  // themselves, so only navigations are gated.
  const shouldGate =
    request.method === "GET" && PROTECTED.test(request.nextUrl.pathname);

  let gated: NextResponse | undefined;
  if (shouldGate) {
    gated = await gate(request);
    if (gated.headers.has("location")) {
      gated.headers.set("Content-Security-Policy", csp);
      return gated;
    }
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });

  // Carry over any refreshed session cookie the auth middleware set; the
  // response above is a different object and would otherwise drop it.
  if (gated) {
    for (const cookie of gated.cookies.getAll()) response.cookies.set(cookie);
  }

  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    // Everything except static assets, which are served straight from disk and
    // need no policy.
    "/((?!_next/static|_next/image|icon.svg|apple-icon|opengraph-image|favicon.ico).*)",
  ],
};
