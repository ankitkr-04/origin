import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mostAtOnce } from "@/lib/race-lab/judge";
import { playRace, REAL_RULES } from "@/lib/race-lab/run";
import { isActive } from "@/lib/race-lab/story";
import type { RaceRules } from "@/lib/race-lab/types";

const race = (rules: Partial<RaceRules>) =>
  playRace({ ...REAL_RULES, ...rules });
const last = (rules: Partial<RaceRules>) => {
  const state = race(rules).steps.at(-1)?.state;
  assert.ok(state);
  return state;
};
const answers = (rules: Partial<RaceRules>) =>
  Object.fromEntries(
    last(rules).requests.map((r) => [`${r.person} ${r.label}`, r.state]),
  );

const every: RaceRules[] = [true, false].flatMap((rowLock) =>
  [true, false].flatMap((idempotencyKey) =>
    [true, false].map((latePayment) => ({
      rowLock,
      idempotencyKey,
      latePayment,
    })),
  ),
);

describe("the race for seat F7", () => {
  it("sells the seat once with the real rules", () => {
    assert.equal(mostAtOnce(race({}).steps), 1);
    assert.equal(last({}).seat, "HELD");
    assert.deepEqual(answers({}), {
      "asha first try": "yes",
      "ravi first try": "no",
      "asha retry": "yes",
    });
    assert.equal(race({}).verdict.good, true);
  });

  it("sells the seat twice without the row lock", () => {
    assert.equal(mostAtOnce(race({ rowLock: false }).steps), 2);
    assert.match(race({ rowLock: false }).verdict.title, /twice/);
  });

  it("sells it three times without lock and key", () => {
    const rules = { rowLock: false, idempotencyKey: false };
    assert.equal(mostAtOnce(race(rules).steps), 3);
    assert.match(race(rules).verdict.title, /three times/);
  });

  it("without the key, the lock still refuses a second booking", () => {
    const rules = { idempotencyKey: false };
    assert.equal(last(rules).bookings.length, 1);
    assert.equal(answers(rules)["asha retry"], "no");
    assert.equal(race(rules).verdict.good, false);
  });

  for (const rules of every) {
    const name = JSON.stringify(rules);

    it(`tells a complete story: ${name}`, () => {
      const { steps } = playRace(rules);
      const end = steps.at(-1)?.state;
      assert.ok(end);
      assert.equal(end.lockedBy, null, "a lock was never released");
      assert.ok(
        end.requests.every((r) => r.state === "yes" || r.state === "no"),
        "a request never got an answer",
      );
      if (!rules.rowLock) {
        assert.ok(steps.every((s) => s.state.lockedBy === null));
        assert.ok(steps.every((s) => !s.sql?.includes("FOR UPDATE")));
      }
      if (!rules.idempotencyKey) {
        assert.ok(steps.every((s) => !s.sql?.includes("idempotency_keys")));
      }
      if (rules.rowLock) assert.equal(mostAtOnce(steps), 1);
    });

    if (rules.latePayment) {
      it(`gives the seat to the original payer: ${name}`, () => {
        const end = playRace(rules).steps.at(-1)?.state;
        assert.ok(end);
        const active = end.bookings.filter(isActive);
        assert.deepEqual(active, [
          { id: 1, person: "asha", status: "CONFIRMED" },
        ]);
        assert.ok(
          end.bookings
            .filter((b) => b.person === "ravi")
            .every((b) => b.status === "SYSTEM_CANCELLED"),
        );
        assert.equal(end.seat, "SOLD");
        assert.equal(end.refunded, true);
      });
    }
  }
});
