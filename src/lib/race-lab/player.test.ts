import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { atEnd, movePlayer, newPlayer } from "@/lib/race-lab/player";

const toEnd = (player = newPlayer()) => {
  let next = player;
  for (let i = 0; i < 50 && !atEnd(next); i++) {
    next = movePlayer(next, { type: "step" });
  }
  return next;
};

describe("the player", () => {
  it("shows the first step at once when play is pressed", () => {
    const player = movePlayer(newPlayer(), { type: "play" });
    assert.equal(player.position, 1);
    assert.equal(player.playing, true);
  });

  it("stops at the verdict and stays there", () => {
    const end = toEnd(movePlayer(newPlayer(), { type: "play" }));
    assert.equal(end.playing, false);
    assert.equal(end.position, end.run.steps.length + 1);
    assert.equal(movePlayer(end, { type: "step" }).position, end.position);
  });

  it("plays again from the start after the end", () => {
    const again = movePlayer(toEnd(), { type: "play" });
    assert.equal(again.position, 1);
    assert.equal(again.playing, true);
  });

  it("starts over when a switch changes", () => {
    const player = movePlayer(toEnd(), { type: "toggle", rule: "rowLock" });
    assert.equal(player.position, 0);
    assert.equal(player.playing, false);
    assert.equal(player.rules.rowLock, false);
    assert.equal(player.run.verdict.good, false);
  });

  it("keeps the switches on reset", () => {
    const off = movePlayer(newPlayer(), { type: "toggle", rule: "rowLock" });
    const reset = movePlayer(toEnd(off), { type: "reset" });
    assert.equal(reset.position, 0);
    assert.equal(reset.rules.rowLock, false);
  });
});
