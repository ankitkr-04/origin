import type { ProjectNumber } from "@/types/content";

/**
 * Short figures that open their own proof: how they were measured, and where.
 * A native popover, so it closes with Escape or a click elsewhere, without
 * JavaScript of our own.
 */
export function NumberChips({
  numbers,
  idPrefix,
}: {
  numbers: ProjectNumber[];
  /** Unique on the page, for example the project's slug. */
  idPrefix: string;
}) {
  if (numbers.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-2">
      {numbers.map((number, i) => {
        const id = `${idPrefix}-number-${i}`;
        return (
          <li key={id}>
            <button
              type="button"
              popoverTarget={id}
              className="min-h-8 cursor-pointer rounded border border-line bg-abyss px-2.5 py-1 text-left font-mono text-xs text-flame decoration-ember/60 decoration-dotted underline-offset-4 transition-colors hover:border-ember/50 hover:underline"
            >
              {number.value} {number.label}
              <span className="sr-only">: how it was measured</span>
            </button>
            <div
              id={id}
              popover="auto"
              role="dialog"
              aria-label={`Proof: ${number.value} ${number.label}`}
              className="receipt w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-ember/40 bg-abyss p-4 text-polar shadow-2xl"
            >
              <p className="font-mono text-sm text-flame">
                {number.value} {number.label}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-mist">
                {number.conditions}
              </p>
              <a
                href={number.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block py-1.5 font-mono text-xs text-flame underline decoration-ember/40 underline-offset-4 hover:decoration-ember"
              >
                See the proof ↗
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
