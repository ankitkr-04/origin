import type { GithubStats } from "@/lib/api/github";

export type HeatmapDay = { date: string; count: number };

export type HeatmapMonth = {
  id: string;
  name: string;
  /** One column a week, Sunday first; null where the month has no day. */
  weeks: (HeatmapDay | null)[][];
};

/** The highest count of each level, from cold to hot. */
const LEVEL_UP_TO = [0, 2, 5, 10, Number.POSITIVE_INFINITY];

/** 0 for a day without contributions, up to 4 for the busiest. */
export function heatLevel(count: number): number {
  return LEVEL_UP_TO.findIndex((upTo) => count <= upTo);
}

export function describeDay({ count, date }: HeatmapDay): string {
  return `${count} ${count === 1 ? "contribution" : "contributions"} on ${date}`;
}

const monthName = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

/** "Jan 2026" where a year begins, otherwise only "Feb". */
export function monthLabel(date: Date): string {
  const name = monthName.format(date);
  return date.getUTCMonth() === 0 ? `${name} ${date.getUTCFullYear()}` : name;
}

/** The time the days cover, such as "Dec 2025 – Dec 2026". */
export function describeRange(days: HeatmapDay[]): string {
  const first = days[0];
  const last = days.at(-1);
  if (!first || !last) return "";
  const withYear = (date: Date) =>
    `${monthName.format(date)} ${date.getUTCFullYear()}`;
  return `${withYear(new Date(first.date))} – ${withYear(new Date(last.date))}`;
}

/** Groups the days by month, so that the months can stand apart in the grid. */
export function groupByMonth(days: HeatmapDay[]): HeatmapMonth[] {
  const months: HeatmapMonth[] = [];
  for (const day of days) {
    const id = day.date.slice(0, 7);
    const date = new Date(`${day.date}T00:00:00Z`);
    const weekday = date.getUTCDay();

    let month = months.at(-1);
    if (month?.id !== id) {
      month = { id, name: monthLabel(date), weeks: [] };
      months.push(month);
    }
    if (month.weeks.length === 0 || weekday === 0) {
      month.weeks.push(new Array(7).fill(null));
    }
    month.weeks[month.weeks.length - 1][weekday] = day;
  }
  return months;
}

export function toDays(stats: GithubStats): HeatmapDay[] {
  return stats.weeks.flatMap((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
    })),
  );
}
