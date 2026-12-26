"use client";

import dynamic from "next/dynamic";
import { SceneBoundary } from "@/components/scenes/scene-boundary";

const ViewPortScene = dynamic(
  () => import("@/components/scenes/view-port-scene"),
  { ssr: false },
);

/** The canvas that drei `<View>`s draw into. Mount it on pages that use one. */
export function GlobalCanvas() {
  return (
    <SceneBoundary>
      <ViewPortScene />
    </SceneBoundary>
  );
}
