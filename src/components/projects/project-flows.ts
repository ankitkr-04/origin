import type { Flow } from "@/components/projects/flow-diagram";

/** StrataDB's write-ahead log, where the 3D scene is not shown. */
export const walFlow: Flow = {
  description:
    "Three writer threads each fill their own block in memory. A full block is sealed and goes through a lock-free queue to one flusher thread. The flusher is the only one that writes, into log segments that were created ahead of time.",
  caption:
    "Each writer fills its own block, so no two threads share one. The flusher is the only thread that writes the file.",
  nodes: [
    {
      id: "writers",
      title: "Writers",
      lines: ["each thread fills", "its own block"],
      at: [0, 0],
      tone: "hot",
    },
    {
      id: "queue",
      title: "Queue",
      lines: ["lock-free, for", "sealed blocks"],
      at: [1, 0],
    },
    {
      id: "flusher",
      title: "Flusher",
      lines: ["the only thread", "that writes"],
      at: [2, 0],
    },
    {
      id: "log",
      title: "Log segments",
      lines: ["created ahead", "of time"],
      at: [3, 0],
    },
  ],
  edges: [
    { from: "writers", to: "queue" },
    { from: "queue", to: "flusher" },
    { from: "flusher", to: "log" },
  ],
};

/** One picture for each project that has one, by slug. Taken from its README. */
export const projectFlows: Record<string, Flow> = {
  ticketledger: {
    description:
      "A client sends a booking with an idempotency key. The server stores the key and locks the seat rows. If the seat is taken it answers 409. If it is free, the booking is held for 15 minutes. A signed Stripe webhook confirms the booking and the seat is sold. If the hold runs out first, a job asks Stripe before it releases the seat, and a late payment still confirms the booking.",
    caption:
      "Key, seats, booking and payment are written in one transaction. The dashed ways are the hard ones: a taken seat, and a hold that ran out.",
    nodes: [
      {
        id: "client",
        title: "Client",
        lines: ["sends a booking", "with its own key"],
        at: [0, 0],
      },
      {
        id: "lock",
        title: "Lock",
        lines: ["key is stored,", "seat rows locked"],
        at: [1, 0],
        tone: "hot",
      },
      {
        id: "hold",
        title: "Hold",
        lines: ["booking HELD", "for 15 minutes"],
        at: [2, 0],
      },
      {
        id: "stripe",
        title: "Stripe",
        lines: ["signed webhook:", "payment succeeded"],
        at: [3, 0],
      },
      {
        id: "taken",
        title: "409",
        lines: ["the seat is taken"],
        at: [1, 1],
      },
      {
        id: "late",
        title: "Hold ran out",
        lines: ["a job asks Stripe", "before releasing"],
        at: [2, 1],
      },
      {
        id: "sold",
        title: "Sold",
        lines: ["booking is", "CONFIRMED"],
        at: [3, 1],
        tone: "hot",
      },
    ],
    edges: [
      { from: "client", to: "lock" },
      { from: "lock", to: "hold" },
      { from: "hold", to: "stripe" },
      { from: "stripe", to: "sold" },
      { from: "lock", to: "taken", dashed: true },
      { from: "hold", to: "late", dashed: true },
      { from: "late", to: "sold", dashed: true },
    ],
  },
  "candidate-ranker": {
    description:
      "The pool of 100,000 candidates is turned into plain features. A score ceiling decides who could still place. Only those go to the language model, which answers 30 yes-or-no questions. Everything is frozen into one Parquet file. The ranking then scores and sorts all candidates on a CPU and writes the best ones with reasons.",
    caption:
      "Everything up to the Parquet file runs once, with the model on a GPU. The ranking after it can run again at any time, on a CPU. Candidates below the ceiling skip the model.",
    nodes: [
      {
        id: "pool",
        title: "Pool",
        lines: ["100,000", "candidates"],
        at: [0, 0],
      },
      {
        id: "features",
        title: "Plain features",
        lines: ["dates, skills,", "companies"],
        at: [1, 0],
      },
      {
        id: "ceiling",
        title: "Score ceiling",
        lines: ["can this person", "still place?"],
        at: [2, 0],
        tone: "hot",
      },
      {
        id: "model",
        title: "Language model",
        lines: ["30 yes-or-no", "questions"],
        at: [3, 0],
      },
      {
        id: "parquet",
        title: "Parquet file",
        lines: ["frozen, one row", "per candidate"],
        at: [3, 1],
      },
      {
        id: "rank",
        title: "Score and sort",
        lines: ["all 100,000", "in under 0.2 s"],
        at: [2, 1],
        tone: "hot",
      },
      {
        id: "top",
        title: "Top 100",
        lines: ["each one with", "its reasons"],
        at: [1, 1],
      },
    ],
    edges: [
      { from: "pool", to: "features" },
      { from: "features", to: "ceiling" },
      { from: "ceiling", to: "model" },
      { from: "model", to: "parquet" },
      { from: "parquet", to: "rank" },
      { from: "rank", to: "top" },
    ],
  },
  axiom: {
    description:
      "Clients talk to one selector thread. It reads the request, the dispatcher parses and validates it, and the command runs against typed storage. A changed key wakes the clients that wait for it and marks the transactions that watch it.",
    caption:
      "One thread does all of this, so two commands never interleave. Writes also go to the append-only file and to the replicas.",
    nodes: [
      {
        id: "clients",
        title: "Clients",
        lines: ["redis-cli and", "redis-benchmark"],
        at: [0, 0],
      },
      {
        id: "selector",
        title: "NIO selector",
        lines: ["one thread", "for everything"],
        at: [1, 0],
        tone: "hot",
      },
      {
        id: "dispatch",
        title: "Dispatcher",
        lines: ["parses, checks,", "queues in MULTI"],
        at: [2, 0],
      },
      {
        id: "command",
        title: "Command",
        lines: ["one class", "for each of 44"],
        at: [3, 0],
      },
      {
        id: "storage",
        title: "Storage",
        lines: ["one repository", "for each type"],
        at: [3, 1],
      },
      {
        id: "wake",
        title: "Key changed",
        lines: ["wakes BLPOP,", "marks WATCH"],
        at: [2, 1],
        tone: "hot",
      },
    ],
    edges: [
      { from: "clients", to: "selector" },
      { from: "selector", to: "dispatch" },
      { from: "dispatch", to: "command" },
      { from: "command", to: "storage" },
      { from: "storage", to: "wake" },
    ],
  },
  stratadb: {
    description:
      "Writer threads take memory from a private buffer and insert into a lock-free skip list, the MemTable. Flushing it to sorted files is planned. For the log, each thread fills its own blocks, passes them through a lock-free queue to one flusher thread, and the flusher writes them to log segments.",
    caption:
      "Both ways work and are tested on their own. Joining them, and the dashed part, come next.",
    nodes: [
      {
        id: "writers",
        title: "Writer threads",
        lines: ["put and delete"],
        at: [0, 0],
      },
      {
        id: "tlab",
        title: "Thread buffer",
        lines: ["a private block", "of the arena"],
        at: [1, 0],
        tone: "hot",
      },
      {
        id: "memtable",
        title: "MemTable",
        lines: ["a lock-free", "skip list"],
        at: [2, 0],
        tone: "hot",
      },
      {
        id: "files",
        title: "Sorted files",
        lines: ["planned"],
        at: [3, 0],
        planned: true,
      },
      {
        id: "blocks",
        title: "Log blocks",
        lines: ["filled by each", "thread alone"],
        at: [0, 1],
      },
      { id: "queue", title: "Queue", lines: ["lock-free"], at: [1, 1] },
      {
        id: "flusher",
        title: "Flusher",
        lines: ["the only thread", "that writes"],
        at: [2, 1],
      },
      {
        id: "segments",
        title: "Log segments",
        lines: ["created ahead", "of time"],
        at: [3, 1],
      },
    ],
    edges: [
      { from: "writers", to: "tlab" },
      { from: "tlab", to: "memtable" },
      { from: "memtable", to: "files", dashed: true },
      { from: "writers", to: "blocks" },
      { from: "blocks", to: "queue" },
      { from: "queue", to: "flusher" },
      { from: "flusher", to: "segments" },
    ],
  },
  "tomato-live": {
    description:
      "When an order is ready, a worker takes it and skips orders that are locked. It locks the nearest free rider within 5 kilometres, then 10, and saves an offer for 30 seconds in the same transaction. When the rider accepts, the database clock decides whether it was in time. The customer then follows the order live.",
    caption:
      "The three warm boxes are one short transaction. Behind it, a unique index refuses a second live offer for the same order.",
    nodes: [
      {
        id: "order",
        title: "Order ready",
        lines: ["waits in the", "same database"],
        at: [0, 0],
      },
      {
        id: "worker",
        title: "Worker",
        lines: ["takes it, skips", "locked ones"],
        at: [1, 0],
        tone: "hot",
      },
      {
        id: "rider",
        title: "Nearest rider",
        lines: ["locked, 5 km", "first, then 10"],
        at: [2, 0],
        tone: "hot",
      },
      {
        id: "offer",
        title: "Offer",
        lines: ["saved, open for", "30 seconds"],
        at: [3, 0],
        tone: "hot",
      },
      {
        id: "accept",
        title: "Rider accepts",
        lines: ["the database", "clock decides"],
        at: [3, 1],
      },
      {
        id: "track",
        title: "Live tracking",
        lines: ["status, position,", "arrival time"],
        at: [2, 1],
      },
    ],
    edges: [
      { from: "order", to: "worker" },
      { from: "worker", to: "rider" },
      { from: "rider", to: "offer" },
      { from: "offer", to: "accept" },
      { from: "accept", to: "track" },
    ],
  },
  verdict: {
    description:
      "A task goes to plain code first. If that has no answer, it goes to a local model whose answer is checked and repaired once. If the check still fails, it goes to a paid model. Each level can finish the task and write the result.",
    caption: "A task moves on only when the cheaper level could not answer it.",
    nodes: [
      { id: "task", title: "Task", at: [0, 0] },
      {
        id: "code",
        title: "Plain code",
        lines: ["must match the", "whole question"],
        at: [1, 0],
      },
      {
        id: "local",
        title: "Local model",
        lines: ["answer, check,", "one repair"],
        at: [2, 0],
        tone: "hot",
      },
      {
        id: "paid",
        title: "Paid model",
        lines: ["one call"],
        at: [3, 0],
      },
      {
        id: "result",
        title: "Result",
        lines: ["every task", "gets one"],
        at: [1, 1],
        span: 3,
      },
    ],
    edges: [
      { from: "task", to: "code" },
      { from: "code", to: "local", dashed: true },
      { from: "local", to: "paid", dashed: true },
      { from: "code", to: "result" },
      { from: "local", to: "result" },
      { from: "paid", to: "result" },
    ],
  },
  "ankitkr-dev": {
    description:
      "Content lives in PostgreSQL. Cached queries read it and pages are rendered on the server. A protected endpoint refreshes the cache by tag. Live numbers come from GitHub, LeetCode and Codeforces. The browser gets finished pages and loads the 3D scenes and the terminal afterwards.",
    caption:
      "Pages are ready before anyone asks for them. One request to the endpoint refreshes only what changed.",
    nodes: [
      {
        id: "database",
        title: "PostgreSQL",
        lines: ["all the content"],
        at: [0, 0],
      },
      {
        id: "cache",
        title: "Cached queries",
        lines: ["each one with", "a tag"],
        at: [1, 0],
        tone: "hot",
      },
      {
        id: "pages",
        title: "Server pages",
        lines: ["rendered ahead", "of time"],
        at: [2, 0],
      },
      {
        id: "browser",
        title: "Browser",
        lines: ["readable without", "JavaScript"],
        at: [3, 0],
      },
      {
        id: "refresh",
        title: "Refresh",
        lines: ["one protected", "endpoint"],
        at: [1, 1],
      },
      {
        id: "stats",
        title: "Live numbers",
        lines: ["GitHub, LeetCode,", "Codeforces"],
        at: [2, 1],
      },
      {
        id: "extras",
        title: "Loaded later",
        lines: ["3D scenes and", "the terminal"],
        at: [3, 1],
      },
    ],
    edges: [
      { from: "database", to: "cache" },
      { from: "cache", to: "pages" },
      { from: "pages", to: "browser" },
      { from: "refresh", to: "cache" },
      { from: "stats", to: "pages" },
      { from: "extras", to: "browser" },
    ],
  },
};
