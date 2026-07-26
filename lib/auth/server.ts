import "server-only";
import { createNeonAuth } from "@neondatabase/auth/next/server";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Copy .env.example to .env and fill it in from your Neon project's Auth tab.`,
    );
  }
  return value;
}

export const auth = createNeonAuth({
  baseUrl: required("NEON_AUTH_BASE_URL"),
  cookies: {
    secret: required("NEON_AUTH_COOKIE_SECRET"),
    // The SDK defaults to 'strict', which means the session cookie is withheld
    // on any top-level navigation that did not originate on this site —
    // following the app link from a mail client or another app on iOS lands
    // you looking signed out until you navigate again. 'lax' still withholds
    // the cookie on cross-site POSTs, so CSRF protection is unchanged, and
    // Server Actions carry their own Origin check on top.
    sameSite: "lax",
  },
});
