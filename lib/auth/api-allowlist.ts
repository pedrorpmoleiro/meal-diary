/**
 * Which Neon Auth endpoints are reachable through app/api/auth/[...path].
 *
 * Kept separate from the route so the rule is unit-tested: this is a security
 * control, and the failure mode is silent (a path quietly becoming reachable).
 *
 * Ceia does all of its auth in Server Actions via the server SDK, which talks
 * to Neon directly and never passes through the route. Only browser-redirect
 * flows need it.
 */
export const ALLOWED_AUTH_PREFIXES = [
  "callback",
  "verify-email",
  "magic-link/verify",
] as const;

export function isAllowedAuthPath(path: readonly string[]): boolean {
  // Reject traversal and empty segments before joining.
  if (path.length === 0) return false;
  if (path.some((segment) => segment === "" || segment === "." || segment === "..")) {
    return false;
  }

  const joined = path.join("/");
  return ALLOWED_AUTH_PREFIXES.some(
    (prefix) => joined === prefix || joined.startsWith(`${prefix}/`),
  );
}
