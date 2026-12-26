import type { RaceRules } from "@/lib/race-lab/types";
import { cn } from "@/lib/utils";

const SWITCHES: { rule: keyof RaceRules; name: string; hint: string }[] = [
  { rule: "rowLock", name: "Row lock", hint: "one booking at a time" },
  { rule: "idempotencyKey", name: "Idempotency key", hint: "knows a repeat" },
  { rule: "latePayment", name: "Late payment", hint: "after the hold ran out" },
];

export function RaceSwitches({
  rules,
  onToggle,
}: {
  rules: RaceRules;
  onToggle: (rule: keyof RaceRules) => void;
}) {
  return (
    <fieldset className="grid gap-2 sm:grid-cols-3">
      <legend className="sr-only">Rules of the race</legend>
      {SWITCHES.map(({ rule, name, hint }) => (
        <button
          key={rule}
          type="button"
          role="switch"
          aria-checked={rules[rule]}
          onClick={() => onToggle(rule)}
          className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg border border-line/70 bg-void/40 px-3 py-2 text-left transition-colors hover:border-ember/50"
        >
          <span>
            <span className="block text-sm text-polar">{name}</span>
            <span className="block text-xs text-mist">{hint}</span>
          </span>
          <span
            className={cn(
              "flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors",
              rules[rule]
                ? "border-ember bg-ember/40"
                : "border-faint bg-transparent",
            )}
            aria-hidden
          >
            <span
              className={cn(
                "size-3 rounded-full transition-transform",
                rules[rule]
                  ? "translate-x-5 bg-flame"
                  : "translate-x-1 bg-faint",
              )}
            />
          </span>
        </button>
      ))}
    </fieldset>
  );
}
