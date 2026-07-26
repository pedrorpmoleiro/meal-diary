import { describe, expect, test } from "bun:test";

import { isAllowedAuthPath } from "@/lib/auth/api-allowlist";

/**
 * The Neon Auth catch-all used to forward every path it was given. Two of those
 * endpoints were a real problem:
 *
 *   get-session / list-sessions  — hand session tokens to page scripts, which
 *                                  defeats the httpOnly cookie
 *   sign-up/email               — answers differently for a registered address,
 *                                  so it is a user-enumeration oracle
 *
 * Neither is used by the app. These tests pin the endpoints shut.
 */
describe("isAllowedAuthPath", () => {
  test("blocks the session-token endpoints", () => {
    expect(isAllowedAuthPath(["get-session"])).toBe(false);
    expect(isAllowedAuthPath(["list-sessions"])).toBe(false);
    expect(isAllowedAuthPath(["list-accounts"])).toBe(false);
    expect(isAllowedAuthPath(["account-info"])).toBe(false);
    expect(isAllowedAuthPath(["token"])).toBe(false);
  });

  test("blocks the user-enumeration surface", () => {
    expect(isAllowedAuthPath(["sign-up", "email"])).toBe(false);
    expect(isAllowedAuthPath(["sign-in", "email"])).toBe(false);
    expect(isAllowedAuthPath(["request-password-reset"])).toBe(false);
  });

  test("blocks every admin endpoint", () => {
    for (const endpoint of [
      "list-users",
      "create-user",
      "remove-user",
      "set-role",
      "impersonate-user",
      "set-user-password",
    ]) {
      expect(isAllowedAuthPath(["admin", endpoint])).toBe(false);
    }
  });

  test("blocks organization endpoints", () => {
    expect(isAllowedAuthPath(["organization", "list-members"])).toBe(false);
    expect(isAllowedAuthPath(["organization", "list"])).toBe(false);
  });

  test("allows the browser-redirect flows that need it", () => {
    expect(isAllowedAuthPath(["callback"])).toBe(true);
    expect(isAllowedAuthPath(["callback", "google"])).toBe(true);
    expect(isAllowedAuthPath(["verify-email"])).toBe(true);
    expect(isAllowedAuthPath(["magic-link", "verify"])).toBe(true);
  });

  test("prefix matching cannot be widened by a lookalike segment", () => {
    // "callbackx" must not ride in on the "callback" allowance.
    expect(isAllowedAuthPath(["callbackx"])).toBe(false);
    expect(isAllowedAuthPath(["callback-evil"])).toBe(false);
    expect(isAllowedAuthPath(["magic-link", "verify-evil"])).toBe(false);
    expect(isAllowedAuthPath(["magic-link"])).toBe(false);
  });

  test("rejects traversal and empty segments", () => {
    expect(isAllowedAuthPath([])).toBe(false);
    expect(isAllowedAuthPath([""])).toBe(false);
    expect(isAllowedAuthPath(["callback", "..", "admin", "list-users"])).toBe(false);
    expect(isAllowedAuthPath(["..", "admin"])).toBe(false);
    expect(isAllowedAuthPath(["callback", "."])).toBe(false);
  });
});
