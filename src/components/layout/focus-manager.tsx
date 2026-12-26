"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** The previous page can stay in the DOM, hidden, so pick the visible one. */
function visibleMain() {
  return [...document.querySelectorAll<HTMLElement>("main")].find((main) =>
    main.checkVisibility(),
  );
}

function focusMain() {
  const main = visibleMain();
  if (!main) return;
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
}

/**
 * Skip link, plus a focus position after each navigation: the new page on the
 * way forward, the link that was used on the way back.
 */
export function FocusManager() {
  const pathname = usePathname();
  const lastFocused = useRef(new Map<string, HTMLElement>());
  const shownPath = useRef(pathname);
  const wentBack = useRef(false);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target;
      if (target instanceof HTMLElement && target.tagName !== "MAIN") {
        lastFocused.current.set(shownPath.current, target);
      }
    };
    const onPopState = () => {
      wentBack.current = true;
    };
    document.addEventListener("focusin", onFocusIn);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  useEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;

    // One frame later: Next.js can render before this popstate listener runs.
    const frame = requestAnimationFrame(() => {
      const previous = wentBack.current
        ? lastFocused.current.get(pathname)
        : undefined;
      wentBack.current = false;
      if (previous?.isConnected && previous.checkVisibility()) {
        previous.focus({ preventScroll: true });
      } else {
        focusMain();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <button
      type="button"
      onClick={() => {
        focusMain();
        visibleMain()?.scrollIntoView();
      }}
      className="sr-only z-[60] rounded-full border border-ember bg-void px-5 py-3 font-mono text-sm text-polar focus:not-sr-only focus:fixed focus:top-2 focus:left-4"
    >
      Skip to content
    </button>
  );
}
