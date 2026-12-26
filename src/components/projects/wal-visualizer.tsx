"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { WalDiagram } from "@/components/projects/wal-diagram";
import { SceneBoundary } from "@/components/scenes/scene-boundary";
import { Button } from "@/components/ui/button";
import { REDUCED_MOTION, useMediaQuery } from "@/hooks/use-media-query";

const Scene = dynamic(
  () => import("@/components/scenes/wal-visualizer-scene"),
  {
    ssr: false,
  },
);

export function WalVisualizer() {
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const [epoch, setEpoch] = useState(1);
  const [appendCounter, setAppendCounter] = useState(0);

  const handleAppend = () => {
    setAppendCounter((prev) => prev + 1);
  };

  if (reducedMotion) {
    return <WalDiagram reason="(Reduced motion active)" />;
  }

  return (
    <SceneBoundary
      fallback={<WalDiagram reason="(3D is not available in this browser)" />}
      pending={
        <div className="h-[480px] rounded-xl border border-line bg-[#02050a]" />
      }
    >
      <figure>
        <div className="relative h-[480px] w-full overflow-hidden rounded-xl border border-line bg-[#02050a] shadow-xl">
          <div aria-hidden className="size-full">
            <Scene appendCounter={appendCounter} onEpochChange={setEpoch} />
          </div>

          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-between gap-4 border-t border-line bg-void/60 p-4 backdrop-blur-md sm:flex-row">
            <p className="flex flex-col">
              <span className="font-mono text-xs tracking-[0.2em] text-mist uppercase">
                Ring Buffer
              </span>
              <span role="status" className="font-mono text-xs text-polar">
                Epoch Cursor:{" "}
                <span className="font-bold text-ember">{epoch}</span>
              </span>
            </p>

            <Button variant="ignite" onClick={handleAppend}>
              Append Record
            </Button>
          </div>
        </div>
        <figcaption className="mt-3 text-sm text-mist">
          The write-ahead log as a ring of 16 slots. Each record goes into the
          next slot: orange while it is written, yellow once it is sealed. When
          the ring is full, all slots turn green as they are flushed.
        </figcaption>
      </figure>
    </SceneBoundary>
  );
}
