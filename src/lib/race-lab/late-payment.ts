import { sql } from "@/lib/race-lab/sql";
import type { Story } from "@/lib/race-lab/story";
import type { RaceRules } from "@/lib/race-lab/types";

/**
 * Fifteen minutes later: Asha's hold runs out, Ravi gets the seat, and only
 * then does Asha's payment arrive. The original payer wins.
 */
export function playLatePayment(rules: RaceRules, story: Story) {
  const { rowLock } = rules;

  if (!rowLock) {
    story.step(
      {
        who: "ravi",
        title: "Ravi pays in time",
        detail:
          "The booking is confirmed. F7 is sold, and Asha still holds it.",
        sql: sql.confirm("Ravi"),
      },
      { seat: "SOLD", bookings: story.settle("ravi", "CONFIRMED") },
    );
  }

  story.step(
    {
      who: "server",
      title: "15 minutes later: no payment from Asha",
      detail:
        "A job looks for holds that ran out. No payment is known, so the booking expires and the seat is free again.",
      sql: sql.expire,
    },
    { seat: "AVAILABLE", bookings: story.settle("asha", "EXPIRED") },
  );

  if (rowLock) {
    story.step(
      {
        who: "ravi",
        title: "Ravi tries again, and pays",
        detail: "F7 is free, so this time it works. The booking is confirmed.",
        sql: `${sql.hold(rules, "ravi-2")}\n${sql.confirm("Ravi")}`,
      },
      {
        seat: "SOLD",
        bookings: story.book("ravi", "CONFIRMED"),
        requests: story.request("ravi", "second try", "yes", "201, paid"),
      },
    );
  }

  story.step(
    {
      who: "server",
      title: "Asha's payment arrives after all",
      detail:
        "The payment succeeded, but the news came after the hold ran out. The original payer gets the seat back, in one transaction.",
      sql: sql.reclaim(rules),
    },
    {
      seat: "SOLD",
      bookings: story
        .settle("ravi", "SYSTEM_CANCELLED")
        .map((b) => (b.id === 1 ? { ...b, status: "CONFIRMED" } : b)),
    },
  );

  story.step(
    {
      who: "server",
      title: "Ravi gets the money back",
      detail:
        "The refund starts only after the commit, so a slow payment provider never keeps a seat locked.",
      sql: "-- after COMMIT, no lock is held\nrefund payment of Ravi's booking via Stripe",
    },
    { refunded: true },
  );
}
