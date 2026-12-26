import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  describeDay,
  describeRange,
  heatLevel,
  monthLabel,
} from "@/lib/heatmap";

const day = (date: string, count = 0) => ({ date, count });

describe("the heatmap", () => {
  it("names the years it covers", () => {
    const days = [day("2025-12-28"), day("2026-05-01"), day("2026-12-26")];
    assert.equal(describeRange(days), "Dec 2025 – Dec 2026");
    assert.equal(describeRange([]), "");
  });
  it("writes the year at January only", () => {
    assert.equal(monthLabel(new Date("2026-01-01")), "Jan 2026");
    assert.equal(monthLabel(new Date("2026-02-01")), "Feb");
  });
  it("sorts counts into levels at their edges", () => {
    assert.deepEqual(
      [0, 1, 2, 3, 5, 6, 10, 11].map(heatLevel),
      [0, 1, 1, 2, 2, 3, 3, 4],
    );
  });
  it("says one contribution, not one contributions", () => {
    assert.equal(
      describeDay(day("2026-05-01", 1)),
      "1 contribution on 2026-05-01",
    );
  });
});
