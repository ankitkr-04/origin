"use client";

import { useSyncExternalStore } from "react";

const noSubscription = () => () => {};

/**
 * The address that was not found. The 404 page is prerendered once for all of
 * them, so the real path is only known in the browser.
 */
export function MissingPath() {
  return useSyncExternalStore(
    noSubscription,
    () => window.location.pathname,
    () => "/this-page",
  );
}
