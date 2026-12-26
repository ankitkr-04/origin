"use client";

import { useEffect, useRef } from "react";
import { describeDay } from "@/lib/heatmap";

const MARGIN = 8; // px to the edge of the window

/**
 * Shows the day under the pointer. One listener for the whole grid, so the
 * squares themselves stay plain server-rendered elements.
 */
export function HeatmapTooltip({ children }: { children: React.ReactNode }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    const tooltip = tooltipRef.current;
    if (!grid || !tooltip) return;

    let scrolling = false;
    let scrollEnd: ReturnType<typeof setTimeout> | undefined;

    const hide = () => {
      tooltip.style.opacity = "0";
    };
    const show = (e: PointerEvent) => {
      // Scrolling moves squares under a resting pointer: not a real hover.
      if (scrolling) return;
      const day = e.target instanceof HTMLElement ? e.target : null;
      const { date, count } = day?.dataset ?? {};
      if (!day || !date || !count) {
        hide();
        return;
      }
      tooltip.textContent = describeDay({ date, count: Number(count) });
      const square = day.getBoundingClientRect();
      const half = tooltip.offsetWidth / 2;
      const center = square.left + square.width / 2;
      const x = Math.min(
        Math.max(center, half + MARGIN),
        document.documentElement.clientWidth - half - MARGIN,
      );
      tooltip.style.transform = `translate(${x - half}px, ${square.top - tooltip.offsetHeight - 6}px)`;
      tooltip.style.opacity = "1";
    };
    const onScroll = () => {
      hide();
      scrolling = true;
      clearTimeout(scrollEnd);
      scrollEnd = setTimeout(() => {
        scrolling = false;
      }, 100);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };

    grid.addEventListener("pointerover", show);
    grid.addEventListener("pointerleave", hide);
    // Capture: the grid's own scroll container does not bubble.
    window.addEventListener("scroll", onScroll, {
      passive: true,
      capture: true,
    });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(scrollEnd);
      grid.removeEventListener("pointerover", show);
      grid.removeEventListener("pointerleave", hide);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <>
      <div ref={gridRef}>{children}</div>
      <div
        ref={tooltipRef}
        className="pointer-events-none fixed top-0 left-0 z-50 rounded border border-line/70 bg-abyss/95 px-2 py-1 font-mono text-xs whitespace-nowrap text-polar opacity-0 shadow-lg transition-opacity duration-150"
        aria-hidden
      />
    </>
  );
}
