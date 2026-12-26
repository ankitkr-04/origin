import type { Project } from "@/types/content";

export const projects: Project[] = [
  {
    slug: "ticketledger",
    name: "TicketLedger",
    tier: "flagship",
    status: "stable",
    year: "2026",
    stack: "Java 25 · Spring Boot 4 · PostgreSQL 19 · Stripe",
    tagline: "Cinema booking where a seat is sold exactly once.",
    summary:
      "A booking backend built around the moments that go wrong: two people on one seat, a retried request, and a payment that lands after the seat was sold to someone else.",
    story: [
      "Selling a ticket looks simple until two people tap the same seat, a client retries after a timeout, or Stripe confirms a payment after the hold ran out. TicketLedger is about those moments. PostgreSQL is the only source of truth: no Redis, no message broker, and no lock outside the database.",
      "Seat rows are locked before their status is checked, and the idempotency key, seats, booking and payment are written in one transaction, so a crash leaves all of them or none.",
      "The hardest case is a late payment. A job asks Stripe what happened before it releases anything. If the payment succeeded, the original payer gets the seat back, and anyone who bought it since is cancelled and refunded after the commit.",
    ],
    highlights: [
      "Row locks in PostgreSQL instead of Redis locks, so the lock and the data cannot disagree",
      "An Idempotency-Key on every booking: a repeat returns the first response, a changed body is rejected",
      "Refunds start only after the commit, so a slow gateway never holds seat locks",
      "An exclusion constraint stops two shows overlapping on one screen, even when two admins save at once",
    ],
    numbers: [
      {
        value: "1 of 5",
        label: "simultaneous requests gets the seat",
        conditions:
          "Five requests for the same seat at once, each with its own key, against real PostgreSQL in a container. One gets 201, four get 409.",
        sourceUrl:
          "https://github.com/ankitkr-04/ticket-ledger/blob/main/src/test/java/com/ticketledger/integration/ConcurrencyIntegrationTest.java",
      },
      {
        value: "54",
        label: "tests",
        conditions:
          "The integration tests run on real PostgreSQL through Testcontainers, because an in-memory database does not lock rows the same way.",
        sourceUrl:
          "https://github.com/ankitkr-04/ticket-ledger/blob/main/README.md#tests",
      },
      {
        value: "12",
        label: "design docs, plus 7 decisions",
        conditions:
          "Written around the failure cases: what can go wrong, how it is noticed, and what happens then.",
        sourceUrl:
          "https://github.com/ankitkr-04/ticket-ledger/blob/main/docs/README.md",
      },
    ],
    hardCases: [
      {
        case: "Two people book the same seat",
        whatHappens:
          "The seat rows are locked before their status is read. One request gets 201, the others 409.",
      },
      {
        case: "A deadlock, or a lock held too long",
        whatHappens:
          "The booking is tried up to 3 times, then answered with 503 so the client can back off.",
      },
      {
        case: "The client sends a booking again",
        whatHappens:
          "The first response is returned. There is no second booking.",
      },
      {
        case: "A payment succeeds after the hold ran out",
        whatHappens:
          "The seats go back to the original payer in one transaction.",
      },
      {
        case: "That seat was already sold again",
        whatHappens:
          "The later booking becomes SYSTEM_CANCELLED and is refunded after the commit.",
      },
      {
        case: "The automatic refund fails",
        whatHappens:
          "The booking becomes REFUND_REQUIRED_MANUAL, with an audit entry for an admin.",
      },
      {
        case: "Two shows overlap on one screen",
        whatHappens:
          "A PostgreSQL exclusion constraint rejects the second one.",
      },
    ],
    limits: [
      "Reading a booking's status, retrying a payment and cancelling as a customer are designed, but have no endpoints yet.",
      "There are no endpoints to browse films, showtimes or free seats.",
      "No load test yet. Correctness under concurrency is tested, throughput is not measured.",
      "Email is a mock that writes to the log.",
    ],
    repoUrl: "https://github.com/ankitkr-04/ticket-ledger",
  },
  {
    slug: "candidate-ranker",
    name: "candidate-ranker",
    tier: "flagship",
    status: "stable",
    year: "2026",
    stack: "Python · Polars · Pydantic · vLLM · Qwen3-4B",
    tagline: "Ranks 100,000 people for one job in under 0.2 seconds.",
    summary:
      "A two-stage pipeline that spends the language model only where it can change the result, then ranks everyone on a CPU.",
    story: [
      "Built for a hackathon with a hard limit: one job description, 100,000 candidates, CPU only, no network, under five minutes.",
      "The expensive work runs once on a GPU and is frozen into a Parquet file. Before asking the model anything, the pipeline computes the best score each candidate could possibly reach, so the model judges only the few thousand who could still place.",
      "The job policy compiles to vectorized Polars expressions. Nobody is removed: penalties push a score towards zero, but the row stays, so every decision can be explained.",
    ],
    highlights: [
      "A score ceiling decides who is worth a model call",
      "The model answers 30 yes-or-no questions instead of inventing a score",
      "The ranking is deterministic: same file, same policy, same order",
      "Plausibility checks for dates, tools and companies that do not fit the timeline",
    ],
    numbers: [
      {
        value: "< 0.2 s",
        label: "to rank 100,000 people",
        conditions:
          "Only the ranking stage, on a CPU, from a 2.5 MB Parquet file. The language model runs once before that, on a GPU.",
        sourceUrl:
          "https://github.com/ankitkr-04/candidate-ranker-v2/blob/main/README.md#sandbox--demo",
      },
      {
        value: "30",
        label: "yes-or-no model checks",
        conditions:
          "Qwen3-4B answers them, and only for the few thousand candidates who could still place.",
        sourceUrl:
          "https://github.com/ankitkr-04/candidate-ranker-v2/blob/main/docs/precompute.md",
      },
      {
        value: "0",
        label: "candidates removed",
        conditions:
          "Penalties push a score towards zero, but the row stays, so every decision can be explained.",
        sourceUrl:
          "https://github.com/ankitkr-04/candidate-ranker-v2/blob/main/docs/architecture.md",
      },
    ],
    hardCases: [
      {
        case: "A candidate cannot reach the top, whatever the model says",
        whatHappens:
          "The best possible score is computed first. Below the bar, the model is not asked.",
      },
      {
        case: "Someone lists a tool from before it existed",
        whatHappens:
          "The penalty grows with the number of such skills and with how far off they are.",
      },
      {
        case: "A job starts before the company was founded",
        whatHappens:
          "The score is multiplied down. A small gap costs little, a gap of years costs a lot.",
      },
      {
        case: "Two candidates have the same score",
        whatHappens:
          "A fixed tie-break decides, so the same file always gives the same order.",
      },
    ],
    limits: [
      "Built for one job description, a machine learning engineer.",
      "The stage with the language model needs a GPU. Only the ranking runs on a plain CPU.",
      "The demo ranks from prepared files. It does not run the model stage.",
    ],
    repoUrl: "https://github.com/ankitkr-04/candidate-ranker-v2",
  },
  {
    slug: "axiom",
    name: "Axiom",
    tier: "flagship",
    status: "stable",
    year: "2025",
    stack: "Java 24 · NIO · RESP · Maven",
    tagline: "A Redis-compatible server on one event loop.",
    summary:
      "An in-memory server that redis-cli and redis-benchmark can talk to: 44 commands, blocking reads, transactions, streams and replication.",
    story: [
      "Axiom started as the CodeCrafters Redis challenge. I wanted to do it completely on my own, so after a while I left the challenge and built the rest without it.",
      "One NIO selector accepts connections, reads requests and runs commands, so two commands never interleave. Blocking reads park the client, and the write that adds data wakes the one that waited longest.",
      "Replicas connect with the real PSYNC handshake and then receive writes as a stream. WAIT blocks until enough of them confirm. The README lists what is still missing, including a real snapshot on the first sync.",
    ],
    highlights: [
      "One thread for all commands, so there are no command locks between clients",
      "WATCH marks keys, and only clients watching a changed key fail their EXEC",
      "Lists use a linked chain of 64-slot nodes, so both ends push and pop without shifting",
      "Geo search reuses the sorted set by interleaving longitude and latitude into the score",
    ],
    numbers: [
      {
        value: "81K",
        label: "GET/s",
        conditions:
          "redis-benchmark with 50 clients, 10,000 requests per command and 3-byte values. One laptop runs both client and server.",
        sourceUrl:
          "https://github.com/ankitkr-04/axiom/blob/main/benchmark.json",
      },
      {
        value: "68K",
        label: "SET/s",
        conditions:
          "redis-benchmark with 50 clients, 10,000 requests per command and 3-byte values. One laptop runs both client and server.",
        sourceUrl:
          "https://github.com/ankitkr-04/axiom/blob/main/benchmark.json",
      },
      {
        value: "≤ 3.1 ms",
        label: "p99 for GET and SET",
        conditions:
          "99 of 100 requests in the same run: 2.1 ms for GET, 3.1 ms for SET.",
        sourceUrl:
          "https://github.com/ankitkr-04/axiom/blob/main/benchmark.json",
      },
      {
        value: "44",
        label: "commands",
        conditions:
          "Strings, lists, sorted sets, streams, geo, pub/sub, transactions, replication and server commands.",
        sourceUrl:
          "https://github.com/ankitkr-04/axiom/blob/main/README.md#commands",
      },
    ],
    hardCases: [
      {
        case: "A client waits for data that is not there yet",
        whatHappens:
          "BLPOP and XREAD BLOCK park the client. The write that adds data wakes the one that waited longest.",
      },
      {
        case: "A watched key changes before EXEC",
        whatHappens:
          "Only the clients watching that key are marked, and their EXEC returns null.",
      },
      {
        case: "Two clients write at the same moment",
        whatHappens:
          "One thread runs every command, so two commands never interleave.",
      },
      {
        case: "A write must reach the replicas",
        whatHappens:
          "The primary tracks an offset for each replica, and WAIT blocks until enough of them confirm.",
      },
    ],
    limits: [
      "Replicas start empty: the first sync sends no snapshot, so a replica only gets the writes made after it connects.",
      "SET, INCR, DECR, LPUSH, RPUSH and XADD are replicated. Other writes are not.",
      "A request must fit one 1 KB read, and pipelined commands after the first are dropped.",
      "No automated tests, password check, TLS, DEL or EXPIRE.",
    ],
    repoUrl: "https://github.com/ankitkr-04/axiom",
  },
  {
    slug: "stratadb",
    name: "StrataDB",
    tier: "flagship",
    status: "active",
    year: "2026",
    stack: "C++26 · CMake · GoogleTest · Google Benchmark",
    tagline: "A storage engine, built from the memory up.",
    summary:
      "An LSM-tree key-value engine in progress. The memory layer, the lock-free table and the write-ahead log work on their own; joining them into one database comes next.",
    story: [
      "StrataDB follows the design behind LevelDB and RocksDB. I am building it from the bottom, where mistakes are hardest to see: memory, concurrency and durability.",
      "Writes go into a lock-free skip list. Readers never take a lock, because epoch-based reclamation frees memory only when nobody can still be reading it.",
      "My first allocator benchmark was wrong: the compiler had removed the work I was measuring. I rebuilt it, and the corrected result is less flattering. The allocator does not beat malloc at allocating. It wins at freeing everything at once.",
    ],
    highlights: [
      "Thread-local buffers cut atomic operations from 2.79 to under 0.0001 per allocation",
      "Freeing a million nodes is 4.8 times faster by resetting the arena",
      "The log picks its block layout and checksum for the drive at startup",
      "162 tests, including runs with more threads than cores to force unlucky timing",
    ],
    numbers: [
      {
        value: "13.2M",
        label: "inserts/s, 4 threads",
        conditions:
          "The MemTable alone, with 24-byte keys and 128-byte values, on a dual-core i3-8130U laptop with 8 GB of memory.",
        sourceUrl:
          "https://github.com/ankitkr-04/strata-db/blob/main/README.md#measured",
      },
      {
        value: "< 0.0001",
        label: "atomic operations per allocation",
        conditions:
          "With a private buffer for each thread. With one shared cursor it was 2.79.",
        sourceUrl:
          "https://github.com/ankitkr-04/strata-db/blob/main/docs/architecture/04-thread-local-allocation.md",
      },
      {
        value: "162",
        label: "tests",
        conditions:
          "The concurrent ones run more threads than the machine has cores, to force unlucky timing.",
        sourceUrl:
          "https://github.com/ankitkr-04/strata-db/blob/main/README.md#build-and-test",
      },
    ],
    hardCases: [
      {
        case: "A reader still uses memory that was just removed",
        whatHappens:
          "Each reader announces its epoch. Memory is freed only when every active reader is newer.",
      },
      {
        case: "Two writers link a node at the same place",
        whatHappens:
          "Each level is linked with compare-and-swap. Readers see the finished node or no node.",
      },
      {
        case: "A block in the log is torn or damaged",
        whatHappens:
          "The reader replays the segments in order and stops there, so nothing broken is read back.",
      },
      {
        case: "Memory runs low",
        whatHappens:
          "put answers FlushNeeded or StallNeeded, so the caller can slow down in time.",
      },
    ],
    limits: [
      "The layers work on their own. They are not joined into one database yet, so there is no open, put or get.",
      "Nothing is flushed to sorted files yet, and there is no compaction.",
      "fsync errors in the log are not handled yet.",
      "The allocator does not beat malloc at allocating. It wins at freeing everything at once.",
    ],
    repoUrl: "https://github.com/ankitkr-04/strata-db",
  },
  {
    slug: "tomato-live",
    name: "Tomato Live",
    tier: "notable",
    status: "stable",
    year: "2026",
    stack: "Java 27 · Spring Boot 4 · PostgreSQL 19 · Gemini API",
    tagline: "Food delivery dispatch that never sends two riders.",
    summary:
      "A solo hackathon backend for dispatch, live tracking and AI support answers. I made the decisions; a coding agent wrote the code under them.",
    story: [
      "Finding a rider is easy. Never making a mistake when many things happen at once is hard. Orders, the job queue and rider capacity share one PostgreSQL database, so each dispatch step is one short transaction, and a unique index refuses a second rider.",
      "For every risky part, the coding agent first had to write a contract with alternatives and a test plan, and could not build until I approved it. We forced the worst races on purpose and planted mistakes to see whether the tests would notice.",
      "Support answers follow one rule: code gathers the facts, a model words them, and code checks the text before anyone reads it.",
    ],
    highlights: [
      "Lock and expiry check are separate, after a forced race let a late accept through",
      "A stuck lock now gives a 503 after 3 seconds, not a 30-second hang",
      "The support validator rejects any number or status that is not in the facts",
    ],
    numbers: [
      {
        value: "0",
        label: "double assignments",
        conditions:
          "300 orders in 2 minutes with 100 riders, three rounds, on one laptop. SQL checked every offer and order event afterwards.",
        sourceUrl:
          "https://github.com/ankitkr-04/tomato/blob/main/docs/benchmarks/BENCH-0004-dispatch-under-load.md",
      },
      {
        value: "0.11 s",
        label: "median wait for the first offer",
        conditions:
          "The same run. Application, database and load generator shared a laptop with 2 cores.",
        sourceUrl:
          "https://github.com/ankitkr-04/tomato/blob/main/docs/benchmarks/BENCH-0004-dispatch-under-load.md",
      },
      {
        value: "772",
        label: "test scenarios",
        conditions:
          "All passed in the run of 25 December 2026, against PostgreSQL 19 in Docker.",
        sourceUrl:
          "https://github.com/ankitkr-04/tomato/blob/main/docs/testing/results/automatic-tests.md",
      },
    ],
    hardCases: [
      {
        case: "Two workers want the same order",
        whatHappens:
          "The second skips what is locked. A unique index allows one live offer for each order.",
      },
      {
        case: "A rider accepts after the 30 seconds",
        whatHappens:
          "409 OFFER_EXPIRED. The database clock decides, read after the locks are held.",
      },
      {
        case: "Many requests wait for one locked order",
        whatHappens:
          "They get a 503 after 3 seconds, and other requests stay usable.",
      },
      {
        case: "The model words a wrong number",
        whatHappens:
          "Code compares it with the facts and sends a fixed text instead.",
      },
    ],
    limits: [
      "One server.",
      "A rider who disappears after accepting is not replaced.",
      "The arrival time does not know real streets.",
      "The support check knows patterns, not meaning, so a false sentence in unusual words can pass.",
    ],
    repoUrl: "https://github.com/ankitkr-04/tomato",
  },
  {
    slug: "ankitkr-dev",
    name: "ankitkr.dev",
    tier: "notable",
    status: "active",
    year: "2026",
    stack: "Next.js 16 · React 19 · TypeScript · Drizzle · Neon · Three.js",
    tagline: "This site, from the 3D scene down to the database.",
    summary:
      "Content in PostgreSQL, cached by tag, with live coding stats, an interactive write-ahead log and a terminal you can open with Ctrl+K.",
    story: [
      "Projects, experience, skills and resumes here are database rows, cached by tag and refreshed through a protected endpoint. GitHub, LeetCode and Codeforces are read on the server, so one failing provider does not break the page.",
    ],
    highlights: [
      "Tag-based caching with one endpoint to refresh only what changed",
      "Reduced-motion versions of every scene",
      "A terminal that searches the same data as the pages",
    ],
    numbers: [],
    hardCases: [
      {
        case: "GitHub, LeetCode or Codeforces does not answer",
        whatHappens:
          "That number is hidden or shown as a minimum. The page never waits for it.",
      },
      {
        case: "The browser has no WebGL",
        whatHappens:
          "Every scene has a drawing or nothing in its place, and the text stays readable.",
      },
      {
        case: "Someone asks the terminal something it cannot prove",
        whatHappens:
          "Code checks the answer against the database. If a number or a project does not match, a fixed answer with links is shown.",
      },
    ],
    limits: [
      "The 3D scenes have no pause button yet.",
      "Browser tests run in Chrome only.",
    ],
    repoUrl: "https://github.com/ankitkr-04/origin",
  },
  {
    slug: "verdict",
    name: "Verdict",
    tier: "notable",
    status: "stable",
    year: "2026",
    stack: "Python · llama.cpp · Qwen · Docker",
    tagline: "Asks the expensive model last.",
    summary:
      "A hackathon agent that answers simple tasks with plain code, tries a small local model next, checks the answer, and pays for a bigger model only when the check fails.",
    story: [
      "Built for the AMD Developer Hackathon, where every token sent to the paid model counted against the score. Each task goes to the cheapest thing that can answer it: plain code, then a local model on two CPU cores, then the paid API.",
      "For calculations the model does not do the arithmetic. It writes Python, and a separate process with CPU and memory limits runs it.",
    ],
    highlights: [
      "Generate, verify, repair, and only then escalate",
      "Time budgets sized from measured speed, 8 to 9 tokens a second",
      "Every task gets an answer, even when its deadline passes",
    ],
    numbers: [
      {
        value: "14 of 29",
        label: "hard tasks needed the paid model",
        conditions:
          "On 2 CPU cores, one task at a time. Running two at once sent 22 of 29. This counts escalations, not correct answers.",
        sourceUrl:
          "https://github.com/ankitkr-04/verdict/blob/main/README.md#measured",
      },
      {
        value: "8 to 9",
        label: "tokens a second, locally",
        conditions:
          "The local model on the same 2-core setup. The token limits of each category are sized to it.",
        sourceUrl:
          "https://github.com/ankitkr-04/verdict/blob/main/README.md#measured",
      },
      {
        value: "8",
        label: "task types, each with its own check",
        conditions:
          "From maths, where the program is run, to summaries, where sentences or words are counted.",
        sourceUrl:
          "https://github.com/ankitkr-04/verdict/blob/main/README.md#how-answers-are-checked",
      },
    ],
    hardCases: [
      {
        case: "The check fails",
        whatHappens:
          "The local model sees the exact error and usually gets one more try. Then the paid model is asked.",
      },
      {
        case: "A task takes too long",
        whatHappens: "After 25 seconds it gets one short remote answer.",
      },
      {
        case: "The paid model cannot be reached",
        whatHappens:
          "The best local answer is kept, even if it was not verified.",
      },
      {
        case: "One task crashes",
        whatHappens: "The others go on, and the results file stays valid.",
      },
    ],
    limits: [
      "Confidence is not proof. A fluent wrong answer can pass in sentiment, logic and factual tasks.",
      "The confidence curve was set from a small set of correct answers, not fitted on a large one.",
      "Code written by the model has CPU, memory and time limits, but no real sandbox.",
      "There is no accuracy score, only a count of escalations.",
    ],
    repoUrl: "https://github.com/ankitkr-04/verdict",
  },
  {
    slug: "hyperlinkr",
    name: "Hyperlinkr",
    tier: "notable",
    status: "stable",
    year: "2025",
    stack: "Rust · Axum · DragonflyDB · Docker",
    tagline: "A URL shortener that gets most answers from memory.",
    summary:
      "Rust URL shortener with a 4-layer NUMA-aware cache hitting >95% — ~50K RPS on 8 GB commodity hardware.",
    story: [
      "Hyperlinkr layers four caches between a request and the database: NUMA-aware L1/L2 with TinyLFU admission, a Bloom filter to swallow misses, and DragonflyDB behind them — together holding a >95% hit rate at ~50K RPS on an 8th-gen i3 with 8 GB of RAM.",
      "The performance work is diagnostic, not decorative: flamegraph profiling identified BASE62 code generation as the real bottleneck, and atomic contention in the Bloom filter surfaced under concurrency. IP-based rate limiting, device- and geo-aware analytics, and a circuit breaker on the DragonflyDB layer round out the production posture.",
    ],
    highlights: [
      "4-layer cache: NUMA-aware L1/L2 + TinyLFU + Bloom filter + DragonflyDB, >95% hit rate",
      "Flamegraph-profiled — BASE62 codegen identified as the true bottleneck",
      "Circuit-breaker failover on the cache layer, IP-based rate limiting",
      "Real-time analytics with device detection and geo-location",
    ],
    numbers: [
      {
        value: "50K",
        label: "requests/s",
        conditions:
          "On a laptop with an 8th-generation i3 and 8 GB of memory, running Manjaro Linux.",
        sourceUrl:
          "https://github.com/ankitkr-04/Hyperlinkr/blob/master/readme.md#-benchmark-results",
      },
      {
        value: "> 95%",
        label: "cache hits, typical",
        conditions:
          "The L1 and L2 caches together, as listed in the cache documentation.",
        sourceUrl:
          "https://github.com/ankitkr-04/Hyperlinkr/blob/master/CACHE.md",
      },
    ],
    hardCases: [],
    limits: [],
    repoUrl: "https://github.com/ankitkr-04/Hyperlinkr",
  },
  {
    slug: "arogya-ai",
    name: "Arogya AI",
    tier: "notable",
    status: "stable",
    year: "2026",
    stack: "FastAPI · LangChain · ChromaDB · Gemini · TypeScript",
    tagline: "A medical RAG engine that knows when not to answer.",
    summary:
      "Stateless medical RAG that routes queries by automated severity assessment, with guardrails against diagnostic hallucination.",
    story: [
      "Arogya AI is a stateless REST workflow over a medical knowledge base: when the initial context lacks symptom detail, the agent generates dynamic follow-up questions instead of guessing.",
      "Retrieval is split into two ChromaDB collections — optimistic for general advice, pessimistic for diagnostic territory — and an automated severity assessment decides which one a query is allowed to touch. Multi-stage prompt guardrails plus Pydantic validation flag clinical red flags, block diagnostic hallucination, and force structured JSON output.",
    ],
    highlights: [
      "Severity-based routing between general-advice and diagnostic vector collections",
      "Dynamic follow-up question generation when symptom context is thin",
      "Multi-stage LLM guardrails + Pydantic validation for clinical red flags",
      "Stateless REST design — every request carries its own context",
    ],
    numbers: [
      {
        value: "2",
        label: "collections, chosen by severity",
        conditions:
          "One for general advice and one for diagnostic questions. An automatic severity check decides which one is searched.",
        sourceUrl:
          "https://github.com/ankitkr-04/arogya_ai/blob/main/README.md",
      },
    ],
    hardCases: [],
    limits: [],
    repoUrl: "https://github.com/ankitkr-04/arogya_ai",
  },
  {
    slug: "museobot",
    name: "MuseoBot",
    tier: "archive",
    status: "stable",
    year: "2025",
    stack: "Next.js · PostgreSQL · Razorpay · Clerk · Botpress",
    tagline: "Museum tickets, from chat to barcode.",
    summary:
      "Full-stack booking with Razorpay payments, an admin dashboard and a Botpress assistant.",
    story: [
      "An admin dashboard shows booking analytics and user activity, and a Botpress assistant handles support questions and sends the ticket link. If a Razorpay event repeats, the booking still gets one ticket.",
    ],
    highlights: [
      "Admin analytics for bookings and user activity",
      "One ticket per booking, even if the payment event repeats",
      "Support chat that sends the ticket link",
    ],
    numbers: [],
    hardCases: [],
    limits: [],
    repoUrl: "https://github.com/ankitkr-04/museobot",
  },
  {
    slug: "misp-dashboard",
    name: "MISP Dashboard",
    tier: "archive",
    status: "stable",
    year: "2026",
    stack: "TypeScript · Python",
    tagline: "A ground-up rewrite of the MISP threat-intel dashboard.",
    summary:
      "Threat-intelligence visualization for the MISP platform, rebuilt from a fork into a modern TypeScript + Python stack.",
    story: [
      "Started as a fork of the official MISP dashboard, rebuilt into its own codebase: a TypeScript front end over a Python data layer, visualizing live threat-intelligence activity from a MISP instance.",
    ],
    highlights: [
      "Full rewrite of the legacy dashboard rather than incremental patching",
      "TypeScript UI over a Python aggregation layer",
    ],
    numbers: [],
    hardCases: [],
    limits: [],
    repoUrl: "https://github.com/ankitkr-04/misp-dashboard-new",
  },
  {
    slug: "quiz-app",
    name: "Quiz App",
    tier: "archive",
    status: "stable",
    year: "2024",
    stack: "Next.js · Prisma · Ant Design",
    tagline: "A full quiz platform, live in production.",
    summary:
      "Quiz creation and play with persistent scoring — an early full-stack build that still runs live on Vercel.",
    story: [
      "An early full-stack project: quiz authoring, timed play, and persistent results over Prisma. Deployed and still live.",
    ],
    highlights: ["Deployed and publicly usable since 2024"],
    numbers: [],
    hardCases: [],
    limits: [],
    repoUrl: "https://github.com/ankitkr-04/quiz-app",
    demoUrl: "https://quiz-app-three-mu-78.vercel.app/",
  },
  {
    slug: "disease-outbreak-prediction",
    name: "Disease Outbreak Prediction",
    tier: "archive",
    status: "stable",
    year: "2025",
    stack: "Python · Jupyter · scikit-learn",
    tagline: "Forecasting outbreaks from public health data.",
    summary: "Machine-learning notebooks that predict disease outbreak risk.",
    story: [
      "An applied ML project working through outbreak prediction on public health data — exploratory analysis, feature engineering, and model comparison in reproducible notebooks.",
    ],
    highlights: [
      "End-to-end notebook workflow from raw data to model evaluation",
    ],
    numbers: [],
    hardCases: [],
    limits: [],
    repoUrl: "https://github.com/ankitkr-04/disease-outbreak-prediction",
  },
];
