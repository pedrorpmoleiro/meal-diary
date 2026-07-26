import { describe, expect, test } from "bun:test";

import { isProtectedPath, shouldGate } from "@/lib/proxy-rules";

/**
 * Regression tests for a bug that made saving a meal fail silently: the proxy
 * redirected Server Action POSTs to the sign-in page, and because a 307
 * preserves the method the mutation was POSTed there instead. The client got
 * HTML where it expected an action result.
 */
describe("shouldGate", () => {
  test("gates navigations to protected routes", () => {
    expect(shouldGate("GET", "/day/2026-07-26")).toBe(true);
    expect(shouldGate("GET", "/day/2026-07-26/lunch")).toBe(true);
    expect(shouldGate("GET", "/calendar/2026-07")).toBe(true);
    expect(shouldGate("GET", "/settings")).toBe(true);
    expect(shouldGate("GET", "/week")).toBe(true);
  });

  test("NEVER gates a non-GET request, whatever the path", () => {
    // This is the whole point. A Server Action POSTs to the page's own URL.
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
      expect(shouldGate(method, "/day/2026-07-26")).toBe(false);
      expect(shouldGate(method, "/day/2026-07-26/lunch")).toBe(false);
      expect(shouldGate(method, "/settings")).toBe(false);
    }
  });

  test("leaves public routes alone", () => {
    for (const path of [
      "/",
      "/auth/sign-in",
      "/auth/sign-up",
      "/privacy",
      "/terms",
      "/api/auth/get-session",
      "/api/export",
      "/robots.txt",
    ]) {
      expect(shouldGate("GET", path)).toBe(false);
    }
  });

  test("does not match paths that merely start with a protected word", () => {
    expect(isProtectedPath("/daydream")).toBe(false);
    expect(isProtectedPath("/settings-export")).toBe(false);
    expect(isProtectedPath("/calendars")).toBe(false);
  });

  test("matches a protected route with no trailing segment", () => {
    expect(isProtectedPath("/settings")).toBe(true);
    expect(isProtectedPath("/settings/")).toBe(true);
  });
});
