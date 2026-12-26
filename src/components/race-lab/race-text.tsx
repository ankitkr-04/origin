import { RaceSql } from "@/components/race-lab/race-sql";
import type { RaceRun } from "@/lib/race-lab/types";

/** The whole race as a list, for reading instead of watching. */
export function RaceText({ run }: { run: RaceRun }) {
  return (
    <details className="border-t border-line/60">
      <summary className="cursor-pointer px-4 py-3 text-sm text-mist transition-colors hover:text-ember">
        Read this race as text
      </summary>
      <ol className="space-y-5 px-4 pb-5">
        {run.steps.map((step, i) => (
          <li key={step.title}>
            <p className="text-sm font-semibold text-polar">
              {i + 1}. {step.title}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-mist">
              {step.detail}
            </p>
            {step.sql ? <RaceSql code={step.sql} className="mt-2" /> : null}
          </li>
        ))}
        <li className="text-sm leading-relaxed text-polar">
          <strong>{run.verdict.title}</strong> {run.verdict.detail}
        </li>
      </ol>
    </details>
  );
}
