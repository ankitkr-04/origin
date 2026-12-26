"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const SWEEP_MS = 1200; // matches the .sweep-go animation

/**
 * Top-to-bottom reveal curtain on page changes. It reads the pathname, which
 * is request data, so it must sit in its own Suspense boundary beside the page
 * and never around it: a boundary around the page sends its HTML twice.
 */
export function PageCurtain() {
  const pathname = usePathname();
  const [sweepKey, setSweepKey] = useState<string | null>(null);
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    setSweepKey(pathname);
    const timer = setTimeout(() => setSweepKey(null), SWEEP_MS);
    return () => clearTimeout(timer);
  }, [pathname]);

  if (sweepKey === null) return null;
  return (
    <div
      key={sweepKey}
      className="reveal-curtain sweep-go"
      aria-hidden="true"
    />
  );
}
