"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { FlowDiagram } from "@/components/projects/flow-diagram";
import { walFlow } from "@/components/projects/project-flows";
import { SceneBoundary } from "@/components/scenes/scene-boundary";
import type { WalVisualizerSceneProps } from "@/components/scenes/wal-visualizer-scene";
import { Button } from "@/components/ui/button";
import { REDUCED_MOTION, useMediaQuery } from "@/hooks/use-media-query";

const Scene = dynamic<WalVisualizerSceneProps>(
  () => import("@/components/scenes/wal-visualizer-scene"),
  { ssr: false },
);

const RECORDS_PER_CLICK = 8;

/** The write-ahead log in motion, or as a drawing where motion is not wanted. */
export function WalVisualizer() {
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const [records, setRecords] = useState(0);
  const [counts, setCounts] = useState({ inMemory: 0, inLog: 0 });

  const drawing = <FlowDiagram id="wal" flow={walFlow} />;
  if (reducedMotion) return drawing;

  return (
    <SceneBoundary
      fallback={drawing}
      pending={
        <div className="h-[30rem] rounded-xl border border-line bg-abyss/60" />
      }
    >
      <figure className="overflow-hidden rounded-xl border border-line bg-abyss/60">
        <div aria-hidden className="h-56 sm:h-96">
          <Scene records={records} onCounts={setCounts} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line/60 p-4">
          <dl className="flex gap-8">
            <div>
              <dt className="text-xs text-mist">Records in memory</dt>
              <dd className="font-display text-2xl font-bold text-flame">
                {counts.inMemory}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-mist">Written to the log</dt>
              <dd className="font-display text-2xl font-bold text-ice">
                {counts.inLog}
              </dd>
            </div>
          </dl>
          <Button
            variant="ignite"
            onClick={() => setRecords((now) => now + RECORDS_PER_CLICK)}
          >
            Write {RECORDS_PER_CLICK} records
          </Button>
        </div>

        <figcaption className="border-t border-line/60 px-4 py-3 text-sm leading-relaxed text-mist">
          Each writer fills its own block, so no two threads share one. A full
          block is sealed and waits in a lock-free queue for the flusher, the
          only thread that writes the file. The log segments are there before
          anything is written. Simplified: a real block holds 4 or 16 KB.
        </figcaption>
      </figure>
    </SceneBoundary>
  );
}
