"use client";

import { useSyncExternalStore } from "react";

/**
 * Browser facts, read with useSyncExternalStore rather than setState in an
 * effect: these are external values, the server snapshot keeps hydration
 * honest, and it satisfies react-hooks/set-state-in-effect without the
 * mounted-flag dance.
 */

const neverChanges = () => () => {};

/** True once the app is running from the home screen rather than a browser tab. */
export function useIsStandalone(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(display-mode: standalone)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      // iOS Safari predates the display-mode media query.
      (window.navigator as { standalone?: boolean }).standalone === true,
    () => false,
  );
}

/** iOS has no install API at all, so it needs instructions instead of a button. */
export function useIsIos(): boolean {
  return useSyncExternalStore(
    neverChanges,
    () => /iphone|ipad|ipod/i.test(window.navigator.userAgent),
    () => false,
  );
}
