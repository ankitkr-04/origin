import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LOG_BLOCKS, RECORDS_PER_BLOCK, WalPipeline } from "@/lib/wal/pipeline";

const FRAME = 1 / 60;

/** Runs until nothing moves, checking a rule after every frame. */
function settle(wal: WalPipeline, check: () => void = () => {}) {
  for (let i = 0; i < 60 * 120; i++) {
    wal.update(FRAME);
    check();
    if (wal.isStill) return;
  }
  assert.fail("the pipeline never came to rest");
}

describe("the write-ahead log", () => {
  it("draws nothing while nobody writes", () => {
    assert.equal(new WalPipeline().isStill, true);
  });

  it("loses no record on the way", () => {
    const wal = new WalPipeline();
    wal.write(30);
    settle(wal, () => {
      const { inMemory, inLog } = wal.counts;
      assert.equal(inMemory + inLog, 30);
    });
    assert.equal(wal.counts.inLog % RECORDS_PER_BLOCK, 0);
    assert.ok(wal.counts.inLog >= 20);
  });

  it("has one flusher, which writes one block at a time", () => {
    const wal = new WalPipeline();
    wal.write(40);
    settle(wal, () => {
      const busy = wal.blocks.filter(
        (b) => b.stage === "flush" || (b.stage === "log" && b.progress < 1),
      );
      assert.ok(busy.length <= 1);
    });
  });

  it("gives every block its own place", () => {
    const wal = new WalPipeline();
    wal.write(60);
    settle(wal, () => {
      for (const stage of ["queue", "log"]) {
        const places = wal.blocks
          .filter((b) => b.stage === stage)
          .map((b) => b.index);
        assert.equal(new Set(places).size, places.length);
        assert.ok(places.every((p) => p >= 0));
      }
    });
  });

  it("starts over when the log is full, and keeps writing", () => {
    const wal = new WalPipeline();
    let most = 0;
    wal.write(LOG_BLOCKS * RECORDS_PER_BLOCK + 24);
    settle(wal, () => {
      most = Math.max(most, wal.counts.inLog);
    });
    assert.equal(most, LOG_BLOCKS * RECORDS_PER_BLOCK);
    assert.ok(wal.counts.inLog > 0 && wal.counts.inLog < most);
  });
});
