"use client";

import dynamic from "next/dynamic";
import { SceneBoundary } from "@/components/scenes/scene-boundary";

const glow = <div className="absolute inset-0 hero-glow" aria-hidden />;

const GlassShardsScene = dynamic(
  () => import("@/components/scenes/glass-shards-scene"),
  { ssr: false, loading: () => glow },
);

export function GlassShardsCanvas() {
  return (
    <div className="fixed inset-0 h-screen w-screen pointer-events-none z-0">
      <SceneBoundary fallback={glow}>
        <GlassShardsScene />
      </SceneBoundary>
    </div>
  );
}
