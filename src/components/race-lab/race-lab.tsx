"use client";

import { useEffect, useReducer } from "react";
import { RaceSql } from "@/components/race-lab/race-sql";
import { RaceStage } from "@/components/race-lab/race-stage";
import { RaceSwitches } from "@/components/race-lab/race-switches";
import { RaceText } from "@/components/race-lab/race-text";
import { Button } from "@/components/ui/button";
import { REDUCED_MOTION, useMediaQuery } from "@/hooks/use-media-query";
import { atEnd, movePlayer, newPlayer } from "@/lib/race-lab/player";
import { START } from "@/lib/race-lab/story";
import { cn } from "@/lib/utils";

const TEST_URL =
  "https://github.com/ankitkr-04/ticket-ledger/blob/main/src/test/java/com/ticketledger/integration/ConcurrencyIntegrationTest.java";

const STEP_MS = 3200; // time to read one step

const REAL_TEST = `-- the real test: five requests for one seat, on real PostgreSQL
-- 1 booking, 4 conflicts, 0 errors`;

/**
 * Two people tap the same seat. The visitor switches the protections of
 * TicketLedger off and sees what they were for.
 */
export function RaceLab({ wide = false }: { wide?: boolean }) {
  const [player, dispatch] = useReducer(movePlayer, undefined, () =>
    newPlayer(),
  );
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const { rules, run, position, playing } = player;
  const ended = atEnd(player);
  const step = run.steps[position - 1];
  const state = step?.state ?? (ended ? run.steps.at(-1)?.state : undefined);

  // biome-ignore lint/correctness/useExhaustiveDependencies: each new position starts a new wait
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => dispatch({ type: "step" }), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, position]);

  const title = ended ? run.verdict.title : step?.title;
  const detail = ended ? run.verdict.detail : step?.detail;

  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-abyss/90 shadow-xl">
      <div className="border-b border-line/60 p-3 sm:p-4">
        <RaceSwitches
          rules={rules}
          onToggle={(rule) => dispatch({ type: "toggle", rule })}
        />
      </div>

      <div className={cn("grid", wide && "lg:grid-cols-[1.1fr_1fr]")}>
        <div className="grid p-3 sm:p-4">
          <RaceStage state={state ?? START} who={step?.who ?? null} />
        </div>

        <div
          className={cn(
            "flex flex-col border-t border-line/60 p-4",
            wide && "lg:border-t-0 lg:border-l",
          )}
        >
          <div aria-live="polite" className="min-h-32 sm:min-h-24">
            <p className="font-mono text-xs text-faint">
              {ended
                ? "Result"
                : position === 0
                  ? "Before the race"
                  : `Step ${position} of ${run.steps.length}`}
            </p>
            <p
              className={cn(
                "mt-1.5 text-lg font-semibold",
                ended && !run.verdict.good ? "text-red-400" : "text-polar",
                ended && run.verdict.good && "text-flame",
              )}
            >
              {title ?? "One seat left, and two people want it."}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-mist">
              {detail ??
                "Play the race with the real rules first. Then switch one off and play it again."}
            </p>
          </div>

          <RaceSql
            code={ended ? REAL_TEST : (step?.sql ?? "-- the SQL of each step")}
            className="mt-4 min-h-60 rounded-lg border border-line/60 bg-void/60 p-3 sm:min-h-48"
          />

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {reducedMotion ? null : (
              <Button
                variant="ignite"
                onClick={() => dispatch({ type: playing ? "pause" : "play" })}
              >
                {playing ? "Pause" : ended ? "Play again" : "Play"}
              </Button>
            )}
            <Button
              variant="frost"
              aria-disabled={ended}
              className="aria-disabled:opacity-50"
              onClick={() => dispatch({ type: "step" })}
            >
              Step
            </Button>
            <button
              type="button"
              aria-disabled={position === 0}
              onClick={() => dispatch({ type: "reset" })}
              className="min-h-11 cursor-pointer px-2 font-mono text-sm text-mist transition-colors hover:text-ember aria-disabled:opacity-50"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <figcaption className="border-t border-line/60 px-4 py-3 text-sm leading-relaxed text-mist">
        A simulation of the real rules, in your browser and with shortened SQL.
        The row lock is proven by{" "}
        <a
          href={TEST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="break-words text-flame underline decoration-ember/40 underline-offset-4 hover:decoration-ember"
        >
          ConcurrencyIntegrationTest ↗
        </a>
      </figcaption>
      {wide ? null : <RaceText run={run} />}
    </figure>
  );
}
