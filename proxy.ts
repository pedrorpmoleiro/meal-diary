import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/lib/auth/server";

/**
 * Next.js 16 renamed the `middleware` file convention to `proxy`.
 *
 * This is an *optimistic* redirect for signed-out visitors, not the security
 * boundary — a matcher change or a moved route would silently drop coverage.
 * The real check is `requireUser()` in lib/dal.ts, called by every page and
 * every server action.
 */
const gate = auth.middleware({ loginUrl: "/auth/sign-in" });

export default function proxy(request: NextRequest) {
  // Server Actions POST to the page's own URL. Redirecting one sends the
  // mutation to the sign-in page instead (a 307 preserves the method), and the
  // client gets HTML where it expected an action result — "An unexpected
  // response was received from the server". Navigations are what we want to
  // gate here; actions guard themselves via requireUser().
  if (request.method !== "GET") return NextResponse.next();

  return gate(request);
}

export const config = {
  matcher: ["/day/:path*", "/week/:path*"],
};
