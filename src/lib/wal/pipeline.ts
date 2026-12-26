/**
 * StrataDB's write-ahead log as a small model for the 3D scene: writers fill
 * their own blocks, a queue carries the full ones, and one flusher writes them
 * to the log. It knows nothing about drawing; the scene reads it each frame.
 */
export const WRITERS = 3;
export const RECORDS_PER_BLOCK = 4;
export const LOG_BLOCKS = 12;

const RECORD_GAP = 0.09; // seconds between two records of one click
const DROP_SECONDS = 0.35;
const SEAL_SECONDS = 0.2;
const MOVE_SECONDS = 0.5;
const REST_SECONDS = 1.6; // the full log is shown before it starts over
const COOL_SECONDS = 1.4;

/** Which writer gets the next record. Uneven, so that blocks fill unevenly. */
const ORDER = [0, 1, 0, 2, 1, 0, 2, 0, 1, 2, 2, 1];

export interface Writer {
  /** For each record in the block: 0 is just thrown in, 1 has landed. */
  records: number[];
  sealing: number;
}

export interface Block {
  id: number;
  writer: number;
  stage: "queue" | "flush" | "log";
  /** Place in the queue or in the log. */
  index: number;
  /** Way from the last place to this one, 0 to 1. */
  progress: number;
  /** 1 while it is in memory, falling to 0 once it is in the log. */
  heat: number;
}

export interface WalCounts {
  inMemory: number;
  inLog: number;
}

export class WalPipeline {
  readonly writers: Writer[] = Array.from({ length: WRITERS }, () => ({
    records: [],
    sealing: 0,
  }));
  blocks: Block[] = [];
  /** 1 while the log is shown, falling to 0 before it starts over. */
  logOpacity = 1;

  private waiting = 0;
  private written = 0;
  private sinceRecord = 0;
  private blockIds = 0;
  private rest = 0;

  write(records: number) {
    this.waiting += records;
  }

  get counts(): WalCounts {
    const landed = this.blocks.filter(
      (b) => b.stage === "log" && b.progress === 1,
    ).length;
    const inBlocks = (this.blocks.length - landed) * RECORDS_PER_BLOCK;
    const inWriters = this.writers.reduce((n, w) => n + w.records.length, 0);
    return {
      inMemory: this.waiting + inWriters + inBlocks,
      inLog: landed * RECORDS_PER_BLOCK,
    };
  }

  /** Nothing moves any more, so no frame has to be drawn. */
  get isStill(): boolean {
    return (
      this.waiting === 0 &&
      this.rest === 0 &&
      this.writers.every(
        (w) =>
          w.records.length < RECORDS_PER_BLOCK &&
          w.records.every((r) => r === 1),
      ) &&
      this.blocks.every((b) => b.stage === "log" && b.heat === 0)
    );
  }

  update(seconds: number) {
    this.takeRecord(seconds);
    this.fillWriters(seconds);
    this.moveBlocks(seconds);
    this.flushNext();
    this.startOverWhenFull(seconds);
  }

  private takeRecord(seconds: number) {
    this.sinceRecord += seconds;
    if (this.waiting === 0 || this.sinceRecord < RECORD_GAP) return;
    // A writer whose block is full seals it first; its turn comes again.
    const writer = this.writers[ORDER[this.written % ORDER.length]];
    if (writer.records.length === RECORDS_PER_BLOCK) return;
    writer.records.push(0);
    this.waiting--;
    this.written++;
    this.sinceRecord = 0;
  }

  private fillWriters(seconds: number) {
    this.writers.forEach((writer, i) => {
      writer.records = writer.records.map((r) =>
        Math.min(1, r + seconds / DROP_SECONDS),
      );
      const full =
        writer.records.length === RECORDS_PER_BLOCK &&
        writer.records.every((r) => r === 1);
      if (!full) return;
      writer.sealing += seconds;
      if (writer.sealing < SEAL_SECONDS) return;
      writer.records = [];
      writer.sealing = 0;
      this.blocks.push({
        id: this.blockIds++,
        writer: i,
        stage: "queue",
        index: this.blocks.filter((b) => b.stage === "queue").length,
        progress: 0,
        heat: 1,
      });
    });
  }

  private moveBlocks(seconds: number) {
    for (const block of this.blocks) {
      block.progress = Math.min(1, block.progress + seconds / MOVE_SECONDS);
      if (block.stage === "log" && block.progress === 1) {
        block.heat = Math.max(0, block.heat - seconds / COOL_SECONDS);
      }
    }
  }

  /** One thread: it takes the next block only when the last one is written. */
  private flushNext() {
    const flushing = this.blocks.find((b) => b.stage === "flush");
    const landing = this.blocks.some(
      (b) => b.stage === "log" && b.progress < 1,
    );
    if (flushing) {
      if (flushing.progress < 1) return;
      flushing.stage = "log";
      flushing.index = this.blocks.filter((b) => b.stage === "log").length - 1;
      flushing.progress = 0;
      return;
    }
    const inLog = this.blocks.filter((b) => b.stage === "log").length;
    const next = this.blocks.find((b) => b.stage === "queue" && b.index === 0);
    if (!next || next.progress < 1 || landing || inLog === LOG_BLOCKS) return;
    next.stage = "flush";
    next.progress = 0;
    for (const block of this.blocks) {
      if (block.stage === "queue") block.index--;
    }
  }

  private startOverWhenFull(seconds: number) {
    const log = this.blocks.filter((b) => b.stage === "log");
    const done = log.length === LOG_BLOCKS && log.every((b) => b.heat === 0);
    if (!done) return;
    this.rest += seconds;
    this.logOpacity = Math.min(1, Math.max(0, (REST_SECONDS - this.rest) * 2));
    if (this.rest < REST_SECONDS) return;
    this.blocks = this.blocks.filter((b) => b.stage !== "log");
    this.logOpacity = 1;
    this.rest = 0;
  }
}
