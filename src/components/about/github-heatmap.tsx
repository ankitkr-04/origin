import { CommitCity } from "@/components/about/commit-city";
import { HeatmapTooltip } from "@/components/about/heatmap-tooltip";
import type { GithubStats } from "@/lib/api/github";
import { describeRange, groupByMonth, heatLevel, toDays } from "@/lib/heatmap";
import { cn } from "@/lib/utils";

/** From cold to hot, by `heatLevel`. */
const LEVELS = [
  "border-line/20 bg-white/5",
  "border-ice/40 bg-ice/20",
  "border-plasma/60 bg-plasma/40",
  "border-flame bg-flame/80",
  "border-ember bg-ember shadow-[0_0_10px_rgba(255,107,0,0.8)]",
];

function Stat({
  label,
  value,
  className,
}: {
  label: string;
  value: number;
  className: string;
}) {
  return (
    <div className="rounded-md border border-line/40 bg-abyss/40 p-4 last:col-span-2">
      <dt className="font-mono text-xs tracking-widest text-mist uppercase">
        {label}
      </dt>
      <dd className={cn("mt-2 font-display text-2xl", className)}>{value}</dd>
    </div>
  );
}

export function GithubHeatmap({ stats }: { stats: GithubStats }) {
  const days = toDays(stats);
  const mostInOneDay = Math.max(0, ...days.map((day) => day.count));

  return (
    <div className="relative mt-8 w-full overflow-hidden rounded-lg border border-line/70 bg-abyss p-6">
      <div className="mb-4 flex items-center justify-between border-b border-line/40 pb-4 md:mb-6">
        <h2 className="font-mono text-xs tracking-[0.2em] text-faint uppercase">
          GitHub Heatmap, {describeRange(days)}
        </h2>
        <span className="hidden font-mono text-xs text-polar md:inline-block">
          {stats.totalContributions} contributions
        </span>
      </div>

      <div className="hidden md:block">
        <CommitCity days={days}>
          <section
            aria-label="GitHub heatmap"
            // biome-ignore lint/a11y/noNoninteractiveTabindex: scrolls sideways, which needs a keyboard stop
            tabIndex={0}
            // From right to left, so that it opens at the newest month
            className="scrollbar-thin w-full overflow-x-auto pb-4 [direction:rtl]"
          >
            <HeatmapTooltip>
              <div
                role="img"
                aria-label={`${stats.totalContributions} GitHub contributions in the last 12 months, at most ${mostInOneDay} on one day`}
                className="flex min-w-max justify-between gap-4 lg:gap-5 [direction:ltr]"
              >
                {groupByMonth(days).map((month) => (
                  <div key={month.id} className="flex flex-col gap-2">
                    <span className="pl-1 font-mono text-xs tracking-wider text-mist uppercase">
                      {month.name}
                    </span>
                    <div className="flex gap-1.5">
                      {month.weeks.map((week, weekIndex) => (
                        <div
                          // biome-ignore lint/suspicious/noArrayIndexKey: weeks keep their place in the grid
                          key={weekIndex}
                          className="flex flex-col gap-1.5"
                        >
                          {week.map((day, dayIndex) => (
                            <div
                              // biome-ignore lint/suspicious/noArrayIndexKey: weekdays keep their place in the grid
                              key={dayIndex}
                              data-date={day?.date}
                              data-count={day?.count}
                              className={cn(
                                "size-3",
                                day &&
                                  "rounded-[3px] border transition-colors duration-300 hover:border-polar",
                                day && LEVELS[heatLevel(day.count)],
                              )}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </HeatmapTooltip>
          </section>
        </CommitCity>
        <p className="mt-2 flex items-center justify-end gap-1.5 font-mono text-xs text-mist">
          <span className="mr-1">Less</span>
          {LEVELS.map((level) => (
            <span
              key={level}
              className={cn("size-3 rounded-[3px] border", level)}
              aria-hidden
            />
          ))}
          <span className="ml-1">More</span>
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 md:hidden">
        <Stat
          label="Total (12mo)"
          value={stats.totalContributions}
          className="text-polar"
        />
        <Stat
          label="Today"
          value={days.at(-1)?.count ?? 0}
          className="text-flame"
        />
        <Stat
          label="Most in one day"
          value={mostInOneDay}
          className="text-plasma"
        />
      </dl>
    </div>
  );
}
