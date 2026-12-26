import { isActive } from "@/lib/race-lab/story";
import type { RaceRules, RaceStep, RaceVerdict } from "@/lib/race-lab/types";

const TIMES = ["never", "once", "twice", "three times"];

/** The most bookings that held the seat at one moment of the race. */
export function mostAtOnce(steps: RaceStep[]): number {
  return Math.max(
    ...steps.map(({ state }) => state.bookings.filter(isActive).length),
  );
}

/** Says in plain words how the race ended. */
export function judge(rules: RaceRules, steps: RaceStep[]): RaceVerdict {
  const sold = mostAtOnce(steps);

  if (sold > 1) {
    return {
      good: false,
      title: `F7 was sold ${TIMES[sold]}.`,
      detail: rules.latePayment
        ? "The late payment settled it in the end, but only after more than one person was told yes."
        : "Somebody will stand in front of a taken seat. Switch the row lock on again.",
    };
  }
  if (!rules.idempotencyKey) {
    return {
      good: false,
      title: "One booking, and one confused customer.",
      detail:
        "The seat is safe, but Asha was told that her own seat is taken. The key exists for exactly this answer.",
    };
  }
  if (rules.latePayment) {
    return {
      good: true,
      title: "The one who paid first has the seat.",
      detail:
        "Ravi was cancelled and refunded. No seat was sold twice at any moment.",
    };
  }
  return {
    good: true,
    title: "One seat, one booking.",
    detail:
      "Ravi got a clear no, and Asha's retry got her first answer back. Now switch something off.",
  };
}
