import type { RaceRules } from "@/lib/race-lab/types";

/** What the seat query answers, written behind it as a comment. */
type Answer = "AVAILABLE" | "waits";

const SEAT = "FROM seats WHERE id = :f7";

const saveKey = (key: string) =>
  `INSERT INTO idempotency_keys (id, request_hash) VALUES ('${key}', …);\n`;

export const sql = {
  check: (rules: RaceRules, key: string, answer: Answer) =>
    `BEGIN;\n${rules.idempotencyKey ? saveKey(key) : ""}SELECT status ${SEAT}${
      rules.rowLock ? "\n  FOR UPDATE" : ""
    };\n${answer === "waits" ? "-- waits for the lock" : "-- AVAILABLE"}`,

  repeatKey: (key: string) =>
    `BEGIN;\n${saveKey(key)}-- waits for the first try`,

  hold: (rules: RaceRules, key: string) =>
    `UPDATE seats SET status = 'HELD' WHERE id = :f7;
INSERT INTO bookings (status, locked_until) VALUES ('HELD', now() + '15 min');
INSERT INTO payments (status) VALUES ('PENDING');
${
  rules.idempotencyKey
    ? `UPDATE idempotency_keys SET response_status = 201 WHERE id = '${key}';\n`
    : ""
}COMMIT;`,

  refuse: `-- the lock is free, the query answers: HELD
ROLLBACK;
-- 409 SEAT_ALREADY_BOOKED`,

  storedAnswer: `-- duplicate key, so nothing is inserted
SELECT response_status, response_body
  FROM idempotency_keys WHERE id = 'asha-1';
-- 201 and the first booking`,

  confirm: (name: string) =>
    `-- signed webhook from Stripe
UPDATE bookings SET status = 'CONFIRMED' WHERE id = :${name.toLowerCase()};
UPDATE seats SET status = 'SOLD' WHERE id = :f7;`,

  expire: `-- every minute, with 30 seconds of patience
UPDATE bookings SET status = 'EXPIRED'
  WHERE status = 'HELD' AND locked_until < now() - '30 s';
UPDATE seats SET status = 'AVAILABLE' WHERE id = :f7;`,

  reclaim: (rules: RaceRules) =>
    `BEGIN;
SELECT * ${SEAT}${rules.rowLock ? " FOR UPDATE" : ""};
UPDATE bookings SET status = 'SYSTEM_CANCELLED' WHERE id = :ravi;
UPDATE bookings SET status = 'CONFIRMED' WHERE id = :asha;
UPDATE seats SET status = 'SOLD' WHERE id = :f7;
COMMIT;`,
};
