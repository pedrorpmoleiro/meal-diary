/**
 * The proxy's gating decision, kept separate from proxy.ts so it can be tested
 * without constructing an auth client (which needs live environment variables).
 *
 * This exists because of a real bug: the proxy was redirecting Server Action
 * POSTs to the sign-in page. A 307 preserves the method, so the mutation went
 * to /auth/sign-in and the client received HTML where it expected an action
 * result — saving a meal failed silently. Only navigations may be gated.
 */

/** Routes a signed-out visitor should be redirected away from. */
export const PROTECTED_ROUTE = /^\/(day|week|calendar|settings)(\/|$)/;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTE.test(pathname);
}

/**
 * Whether the optimistic sign-in redirect should run for this request.
 *
 * Never for anything but GET: Server Actions POST to the page's own URL, and
 * they guard themselves via `requireUser()`.
 */
export function shouldGate(method: string, pathname: string): boolean {
  return method === "GET" && isProtectedPath(pathname);
}
