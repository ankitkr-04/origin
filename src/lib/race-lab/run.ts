import { judge } from "@/lib/race-lab/judge";
import { playLatePayment } from "@/lib/race-lab/late-payment";
import { sql } from "@/lib/race-lab/sql";
import { Story } from "@/lib/race-lab/story";
import type { RaceRules, RaceRun } from "@/lib/race-lab/types";

export const REAL_RULES: RaceRules = {
  rowLock: true,
  idempotencyKey: true,
  latePayment: false,
};

/**
 * Plays the whole race for one set of switches. Everything is decided here, in
 * order, so the interface only has to show step after step.
 *
 * The rules are those of TicketLedger. Two orders of events are fixed to make
 * the race visible: Asha's request reaches the row first, and her phone sends
 * it again while the first one is still running.
 */
export function playRace(rules: RaceRules): RaceRun {
  const { rowLock, idempotencyKey, latePayment } = rules;
  const story = new Story();

  story.step(
    {
      who: "both",
      title: "Asha and Ravi tap F7",
      detail: idempotencyKey
        ? "Two booking requests at the same moment. Each one carries its own Idempotency-Key."
        : "Two booking requests at the same moment, without a key that would mark a repeat.",
      sql: null,
    },
    {
      requests: [
        { person: "asha", label: "first try", state: "sent", text: "sent" },
        { person: "ravi", label: "first try", state: "sent", text: "sent" },
      ],
    },
  );

  story.step(
    {
      who: "asha",
      title: rowLock ? "Asha locks the row, then reads it" : "Asha reads F7",
      detail: rowLock
        ? "The lock comes first, the question second. Until this transaction ends, nobody else can book F7."
        : "F7 is free. Nothing stops anybody else from reading the same answer.",
      sql: sql.check(rules, "asha-1", "AVAILABLE"),
    },
    {
      lockedBy: rowLock ? "asha" : null,
      requests: story.request(
        "asha",
        "first try",
        "reading",
        "reads AVAILABLE",
      ),
    },
  );

  story.step(
    {
      who: "ravi",
      title: rowLock ? "Ravi has to wait" : "Ravi reads F7 too",
      detail: rowLock
        ? "The same query stops at the locked row. Ravi has read nothing yet, so there is no old answer to act on."
        : "Still AVAILABLE, because Asha has not written anything. Now two people believe that the seat is free.",
      sql: sql.check(rules, "ravi-1", rowLock ? "waits" : "AVAILABLE"),
    },
    {
      requests: story.request(
        "ravi",
        "first try",
        rowLock ? "waiting" : "reading",
        rowLock ? "waits for the row" : "reads AVAILABLE",
      ),
    },
  );

  const retryWaits = idempotencyKey || rowLock;
  story.step(
    {
      who: "asha",
      title: "Asha's phone gives up and sends again",
      detail: idempotencyKey
        ? "The same request with the same key. The key is being used by the first try, so this one waits for it."
        : rowLock
          ? "Without a key the server takes it for a new booking. It waits in line for the row."
          : "Without a key the server takes it for a new booking, and F7 still reads AVAILABLE.",
      sql: idempotencyKey
        ? sql.repeatKey("asha-1")
        : sql.check(rules, "asha-1", rowLock ? "waits" : "AVAILABLE"),
    },
    {
      requests: story.request(
        "asha",
        "retry",
        retryWaits ? "waiting" : "reading",
        idempotencyKey
          ? "waits for the key"
          : rowLock
            ? "waits for the row"
            : "reads AVAILABLE",
      ),
    },
  );

  story.step(
    {
      who: "asha",
      title: "Asha's first try is saved",
      detail:
        "Seat, booking and payment are written together. The answer is 201, but her phone no longer listens to this one.",
      sql: sql.hold(rules, "asha-1"),
    },
    {
      seat: "HELD",
      lockedBy: null,
      bookings: story.book("asha"),
      requests: story.request("asha", "first try", "yes", "201, not received"),
    },
  );

  if (rowLock) {
    story.step(
      {
        who: "ravi",
        title: "Ravi gets the row, and a clear no",
        detail:
          "The lock is free, so the query runs now and sees what Asha wrote. Nothing is saved for Ravi.",
        sql: sql.refuse,
      },
      {
        requests: story.request("ravi", "first try", "no", "409, seat taken"),
      },
    );
  } else {
    story.step(
      {
        who: "ravi",
        title: "Ravi's booking is saved as well",
        detail:
          "Ravi acts on the answer from before. HELD is written over HELD, and both of them have been told yes.",
        sql: sql.hold(rules, "ravi-1"),
      },
      {
        bookings: story.book("ravi"),
        requests: story.request("ravi", "first try", "yes", "201, booked"),
      },
    );
  }

  if (idempotencyKey) {
    story.step(
      {
        who: "asha",
        title: "The retry gets the first answer back",
        detail:
          "The key is already there, so the stored response is returned: the same booking, not a second one.",
        sql: sql.storedAnswer,
      },
      {
        requests: story.request("asha", "retry", "yes", "201, same booking"),
      },
    );
  } else if (rowLock) {
    story.step(
      {
        who: "asha",
        title: "Asha is told that her own seat is taken",
        detail:
          "The lock prevents a second booking, but nothing tells the server who is asking. She has the seat and sees an error.",
        sql: sql.refuse,
      },
      {
        requests: story.request("asha", "retry", "no", "409, seat taken"),
      },
    );
  } else {
    story.step(
      {
        who: "asha",
        title: "The retry books F7 once more",
        detail:
          "A third booking for one seat. Asha will be asked to pay twice.",
        sql: sql.hold(rules, "asha-1"),
      },
      {
        bookings: story.book("asha"),
        requests: story.request("asha", "retry", "yes", "201, booked again"),
      },
    );
  }

  if (latePayment) playLatePayment(rules, story);

  return { steps: story.steps, verdict: judge(rules, story.steps) };
}
