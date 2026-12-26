"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const noSubscription = () => () => {};

export default function NotFound() {
  // This page is prerendered once for every missing address, so the real path
  // is only known in the browser.
  const pathname = useSyncExternalStore(
    noSubscription,
    () => window.location.pathname,
    () => "/this-page",
  );

  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-5 text-center bg-void">
      <p className="font-mono text-xs tracking-[0.25em] text-ice uppercase">
        404 · <em className="not-italic text-aurora">COLD MISS</em>
      </p>
      <h1 className="font-display font-[190] text-7xl md:text-8xl lg:text-9xl tracking-[0.12em] leading-none my-6 bg-gradient-to-b from-polar to-ice bg-clip-text text-transparent select-none">
        404
      </h1>
      <p className="font-mono text-[11.5px] md:text-xs leading-[1.9] text-faint tracking-wider mb-8 uppercase max-w-lg">
        GET {pathname} → MISS
        <br />
        object not found in any tier
      </p>
      <Button variant="frost" href="/">
        Return to the hot path
      </Button>
    </main>
  );
}
