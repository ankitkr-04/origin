import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { firstGood } from "@/lib/ask/first-good";

const PATIENCE = { nextAfterMs: 20, giveUpAfterMs: 120 };

/** Answers after a time, or fails when the text starts with "!". */
function pretend(plan: Record<string, [number, string]>) {
  const asked: string[] = [];
  const stopped: string[] = [];
  const ask = (model: string, signal: AbortSignal) => {
    asked.push(model);
    signal.addEventListener("abort", () => stopped.push(model));
    const [ms, text] = plan[model];
    return new Promise<string>((resolve, reject) =>
      setTimeout(
        () => (text[0] === "!" ? reject(new Error(text)) : resolve(text)),
        ms,
      ),
    );
  };
  return { ask, asked, stopped };
}

describe("asking several models", () => {
  it("asks only the first when it answers in time", async () => {
    const { ask, asked } = pretend({ a: [1, "A"], b: [1, "B"] });
    const got = await firstGood(["a", "b"], ask, PATIENCE);
    assert.deepEqual(got, { model: "a", value: "A", failed: [] });
    assert.deepEqual(asked, ["a"]);
  });
  it("asks the next at once when one fails", async () => {
    const { ask } = pretend({ a: [1, "!503"], b: [1, "B"] });
    const patient = { nextAfterMs: 60_000, giveUpAfterMs: 60_000 };
    const got = await firstGood(["a", "b"], ask, patient);
    assert.deepEqual(got, { model: "b", value: "B", failed: ["a: !503"] });
  });
  it("lets a slow model win when the next one is even slower", async () => {
    const { ask, asked, stopped } = pretend({ a: [40, "A"], b: [90, "B"] });
    const got = await firstGood(["a", "b"], ask, PATIENCE);
    assert.equal(got.model, "a");
    assert.deepEqual(asked, ["a", "b"]);
    assert.ok(stopped.includes("b"));
  });
  it("fails with every reason when no model answers", async () => {
    const { ask } = pretend({ a: [1, "!503"], b: [1, "!429"] });
    await assert.rejects(firstGood(["a", "b"], ask, PATIENCE), {
      message: "a: !503; b: !429",
    });
  });
  it("gives up after the longest time", async () => {
    const { ask } = pretend({ a: [400, "A"] });
    await assert.rejects(firstGood(["a"], ask, PATIENCE), /gave up/);
  });
  it("fails without any model", async () => {
    await assert.rejects(firstGood([], pretend({}).ask, PATIENCE));
  });
});
