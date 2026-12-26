import type { Article, Lesson } from "@/types/content";

const STRATA = "https://github.com/ankitkr-04/strata-db/blob/main";
const VERDICT = "https://github.com/ankitkr-04/verdict/blob/main";
const TOMATO = "https://github.com/ankitkr-04/tomato/blob/main";

export const lessons: Lesson[] = [
  {
    projectSlug: "stratadb",
    title: "The benchmark that measured nothing",
    believed:
      "My arena allocator was far faster than malloc. My first benchmark said so.",
    measured:
      "The compiler had removed the work I was timing. In the corrected run, with 4 threads, malloc made 2.37 million allocations a second and the arena 0.76 million.",
    changed:
      "I rebuilt the benchmark and published the result that is less flattering. The arena stays for another reason: it frees a million nodes 4.8 times faster.",
    sourceUrl: `${STRATA}/README.md#measured`,
  },
  {
    projectSlug: "stratadb",
    title: "Lock-free is not the same as scalable",
    believed:
      "Without a lock, more threads would simply mean more allocations.",
    measured:
      "Every thread fought over the same cache line, at 2.79 atomic operations for each allocation. The arena was slower than malloc.",
    changed:
      "Each thread got its own buffer. Atomic operations fell below 0.0001 per allocation and the rate rose from 0.76 to 2.00 million a second. That is close to malloc, not past it.",
    sourceUrl: `${STRATA}/docs/architecture/04-thread-local-allocation.md`,
  },
  {
    projectSlug: "verdict",
    title: "Two answers were worse than one",
    believed:
      "Two answers for each task, compared with each other, would show which ones to trust.",
    measured:
      "On 2 CPU cores the second answer never finished in time. Running two at once sent 22 of 29 tasks to the paid model, and one at a time only 14.",
    changed:
      "One answer with a calibrated confidence score. If the score is below the limit for that kind of task, the paid model gets it.",
    sourceUrl: `${VERDICT}/README.md#measured`,
  },
  {
    projectSlug: "tomato-live",
    title: "One stuck lock, thirty seconds for everyone",
    believed:
      "The coding agent said that one stuck lock could hang every request. I doubted it.",
    measured:
      "We forced it. 150 requests waited for one locked order: 58 of them got an error 500 after 30 seconds, and people who only read another order waited 29.",
    changed:
      "A request now waits 3 seconds for a connection and then gets a 503. The same readers had their answer after 2.3 seconds.",
    sourceUrl: `${TOMATO}/docs/benchmarks/BENCH-0005-no-free-connection.md`,
  },
];

/** The newest posts when this was written; the live feed replaces them. */
export const articles: Article[] = [
  {
    title:
      "Hitting 13 Million Writes/Sec: Engineering a Lock-Free SkipList in C++26",
    url: "https://medium.com/@ak0182274/hitting-13-million-writes-sec-engineering-a-lock-free-skiplist-in-c-26-4ec47bcb6c93",
    publishedAt: new Date("2026-05-15T11:09:23Z"),
  },
  {
    title: "Why My Lock-Free Arena Was Slower Than new (And How TLAB Fixed It)",
    url: "https://medium.com/@ak0182274/why-my-lock-free-arena-was-slower-than-new-and-how-tlab-fixed-it-5b86fed4c766",
    publishedAt: new Date("2026-04-25T02:46:57Z"),
  },
  {
    title:
      "Before the SkipList: Building the Memory Safety Foundation for a C++26 Storage Engine",
    url: "https://medium.com/@ak0182274/before-the-skiplist-building-the-memory-safety-foundation-for-a-c-26-storage-engine-e187caa4a04a",
    publishedAt: new Date("2026-04-22T01:54:32Z"),
  },
];
