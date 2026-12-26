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
    metrics: [
      "5 requests, 1 seat: 1 booking, 4 conflicts",
      "54 tests on real PostgreSQL",
      "12 design docs, 7 decisions",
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
    metrics: [
      "100,000 ranked in < 0.2 s on CPU",
      "30 yes-or-no model checks",
      "No candidate removed",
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
    metrics: [
      "81K GET/s, 68K SET/s",
      "p99 ≤ 3.1 ms, 50 clients",
      "44 commands",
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
    metrics: [
      "13.2M inserts/s, 4 threads",
      "162 tests",
      "Not joined into one database yet",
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
    metrics: [
      "0 double assignments, 300 orders in 2 min",
      "772 test scenarios",
      "0.11 s median to first offer",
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
    metrics: ["Content in PostgreSQL", "Ctrl+K terminal"],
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
    metrics: ["3 levels: code, local, paid", "8 task types"],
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
    metrics: ["~50K RPS on 8 GB hardware", ">95% cache hit rate"],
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
    metrics: ["2 severity-routed collections", "Structured JSON enforced"],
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
    metrics: ["One ticket per booking", "Support chat"],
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
    metrics: ["Threat-intel", "Rewrite"],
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
    metrics: ["Live on Vercel"],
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
    metrics: ["Applied ML"],
    repoUrl: "https://github.com/ankitkr-04/disease-outbreak-prediction",
  },
];

export const achievements = [
  {
    value: "Global Rank 15",
    context: "TCS CodeVita Season 13 — out of 669,000+ participants worldwide",
    note: "Top 0.003% in one of the world's largest coding competitions",
  },
  {
    value: "Expert · 1663",
    context: "Codeforces competitive rating",
    note: "Externally verifiable, earned across rated contests",
  },
];

export const experiences = [
  {
    company: "ControlShift Talent",
    role: "Web Developer Intern",
    period: "Feb — May 2025",
    summary:
      "Architected real-time infrastructure in production for a live AI interviewing platform.",
    highlights: [
      "Architected real-time infrastructure for a live AI interviewer — WebRTC signaling server + WebSocket layer with heartbeat, room management, and reconnection for candidate–AI video sessions.",
      "Built a collaborative code editor over WebSocket, syncing client state live during interviews.",
      "Async job queues (BullMQ + Redis) for blocking email I/O, with retry and dead-letter handling.",
      "30+ REST endpoints with input validation and centralized error handling; 25+ unit tests on auth/booking paths.",
    ],
  },
];

export const certifications = [
  "Oracle Cloud Infrastructure 2025 Developer Professional (1Z0-1084-25)",
  "AWS Academy — Cloud Foundations",
];

export const identity = {
  name: "Ankit Kumar",
  headline:
    "I build scalable backend systems and the infrastructure that powers them.",
  headlineParts: [
    "I build ",
    "scalable backend systems",
    " and the infrastructure that powers them.",
  ],
  positioning:
    "Final-year CS student and Codeforces Expert focused on backend engineering—building high-throughput APIs, reliable systems, and real-time infrastructure.",
  location: "Bhopal, India",
  education: "B.Tech CSE · LNCT Bhopal · Class of 2026",
  email: "ak0182274@gmail.com",
  githubUrl: "https://github.com/ankitkr-04",
  githubHandle: "ankitkr-04",
  leetcodeHandle: "ankitkr_04",
  codeforcesHandle: "Ankit_Kr04",
  aboutNarrative: [
    "I'm a final-year Computer Science student who started by building APIs and kept digging deeper to understand how systems work under the hood. This curiosity led me to explore the full depth of the stack—from building a storage engine with memory management in C++26, to writing a Redis-compatible server driven by a single event loop, and designing high-concurrency booking platforms.",
    "My focus is on systems engineering and performance. I believe in measuring what matters, so I back my work with benchmarks and tests. I'm always learning, and if something is a work in progress, I'm upfront about it.",
    "When I'm not at the terminal, you'll probably find me solving competitive programming challenges (Codeforces Expert) or playing chess.",
  ],
};

export const socialLinks = [
  { label: "GitHub", href: "https://github.com/ankitkr-04" },
  { label: "LinkedIn", href: "https://linkedin.com/in/ankitkr04" },
  { label: "X / Twitter", href: "https://x.com/AnkitKr_04" },
];

export const achievementStats = [
  {
    value: "#15",
    label: "TCS CodeVita S13, global",
    detail: "of 669,000+ participants",
  },
  {
    value: "1663",
    label: "Codeforces Expert",
    detail: "externally verifiable rating",
  },
  {
    value: "OCI",
    label: "Oracle Cloud certified",
    detail: "2025 Developer Professional",
  },
  {
    value: "8.41",
    label: "CGPA / 10",
    detail: "B.Tech CSE, class of 2026",
  },
];

export const education = {
  degree: "B.Tech, Computer Science & Engineering",
  institution: "Lakshmi Narain College of Technology, Bhopal",
  period: "Aug 2023 — May 2026",
  cgpa: "8.41 / 10",
};

export const resumes = [
  {
    label: "Distributed Systems",
    fileUrl: "/resume/ankit-resume-2025-11-distributed-systems.pdf",
    focusAreas: ["Distributed Systems", "Performance Optimization"],
    isCurrent: false,
    updatedAt: new Date("2025-11-15T00:00:00Z"),
  },
  {
    label: "Backend Engineering",
    fileUrl: "/resume/ankit-resume-2025-12-backend.pdf",
    focusAreas: ["General Backend", "Spring Boot"],
    isCurrent: false,
    updatedAt: new Date("2025-12-15T00:00:00Z"),
  },
  {
    label: "Backend Engineering",
    fileUrl: "/resume/ankit-resume-2026-01-backend.pdf",
    focusAreas: ["General Backend"],
    isCurrent: false,
    updatedAt: new Date("2026-01-15T00:00:00Z"),
  },
  {
    label: "Web Engineering",
    fileUrl: "/resume/ankit-resume-2026-02-web-engineering.pdf",
    focusAreas: ["Web Engineering", "WebSockets"],
    isCurrent: false,
    updatedAt: new Date("2026-02-15T00:00:00Z"),
  },
  {
    label: "Backend Engineering",
    fileUrl: "/resume/ankit-resume-2026-03-backend.pdf",
    focusAreas: ["General Backend", "Spring Boot"],
    isCurrent: false,
    updatedAt: new Date("2026-03-15T00:00:00Z"),
  },
  {
    label: "Systems Engineering",
    fileUrl: "/resume/ankit-resume-2026-04-systems.pdf",
    focusAreas: ["Concurrency", "Real-Time Infrastructure"],
    isCurrent: false,
    updatedAt: new Date("2026-04-10T00:00:00Z"),
  },
  {
    label: "Systems Engineering (Qualcomm)",
    fileUrl: "/resume/ankit-resume-2026-04-qualcomm.pdf",
    focusAreas: ["Systems Engineering", "Qualcomm"],
    isCurrent: false,
    updatedAt: new Date("2026-04-12T00:00:00Z"),
  },
  {
    label: "Full-Stack AI (Cognizant)",
    fileUrl: "/resume/ankit-resume-2026-04-cognizant-ai.pdf",
    focusAreas: ["Full-Stack AI", "RAG Pipelines"],
    isCurrent: false,
    updatedAt: new Date("2026-04-15T00:00:00Z"),
  },
  {
    label: "Backend Architecture (Infosys)",
    fileUrl: "/resume/ankit-resume-2026-04-infosys.pdf",
    focusAreas: ["Backend Architecture", "Low-Level Infrastructure"],
    isCurrent: false,
    updatedAt: new Date("2026-04-20T00:00:00Z"),
  },
  {
    label: "C++ Systems",
    fileUrl: "/resume/ankit-resume-2026-05-cpp.pdf",
    focusAreas: ["C++ Systems", "Memory Allocators", "Linux"],
    isCurrent: true,
    updatedAt: new Date("2026-05-15T00:00:00Z"),
  },
];

export const skills = [
  { category: "Languages", name: "Java (Primary)" },
  { category: "Languages", name: "C++ (C++26)" },
  { category: "Languages", name: "Rust" },
  { category: "Languages", name: "Python" },
  { category: "Languages", name: "TypeScript / JavaScript" },
  { category: "Languages", name: "SQL" },

  { category: "Backend & Frameworks", name: "Spring Boot" },
  { category: "Backend & Frameworks", name: "FastAPI" },
  { category: "Backend & Frameworks", name: "Axum" },
  { category: "Backend & Frameworks", name: "Next.js" },
  { category: "Backend & Frameworks", name: "REST APIs" },
  { category: "Backend & Frameworks", name: "WebSockets" },
  { category: "Backend & Frameworks", name: "WebRTC" },

  { category: "Databases & Caching", name: "PostgreSQL (HikariCP)" },
  { category: "Databases & Caching", name: "Redis" },
  { category: "Databases & Caching", name: "DragonflyDB" },
  { category: "Databases & Caching", name: "ChromaDB (Vector DB)" },

  { category: "Systems & Concurrency", name: "Java NIO" },
  { category: "Systems & Concurrency", name: "Virtual Threads (Java 21)" },
  { category: "Systems & Concurrency", name: "Lock-free Data Structures" },
  {
    category: "Systems & Concurrency",
    name: "Memory Allocators (Arena, TLAB)",
  },
  { category: "Systems & Concurrency", name: "Epoch-based Reclamation" },
  { category: "Systems & Concurrency", name: "MVCC" },
  { category: "Systems & Concurrency", name: "Event-driven I/O" },

  { category: "AI & LLMs", name: "LangChain" },
  { category: "AI & LLMs", name: "RAG Pipelines" },
  { category: "AI & LLMs", name: "Prompt Engineering" },
  { category: "AI & LLMs", name: "Gemini" },
  { category: "AI & LLMs", name: "Qwen3-4B" },
  { category: "AI & LLMs", name: "Prompt Guardrails (Pydantic)" },

  { category: "Infrastructure & Tools", name: "Linux" },
  { category: "Infrastructure & Tools", name: "Docker" },
  { category: "Infrastructure & Tools", name: "AWS (EC2, Lambda)" },
  { category: "Infrastructure & Tools", name: "Oracle Cloud Infrastructure" },
  { category: "Infrastructure & Tools", name: "Git" },
  { category: "Infrastructure & Tools", name: "Prometheus" },
  { category: "Infrastructure & Tools", name: "Grafana" },

  { category: "C++/Systems Tooling", name: "CMake" },
  { category: "C++/Systems Tooling", name: "GDB" },
  { category: "C++/Systems Tooling", name: "perf" },
  { category: "C++/Systems Tooling", name: "TSAN/ASAN/UBSAN" },
  { category: "C++/Systems Tooling", name: "Valgrind" },
  { category: "C++/Systems Tooling", name: "Google Benchmark" },

  { category: "Message Queues / Async", name: "BullMQ" },
  { category: "Message Queues / Async", name: "Redis Pub/Sub" },
];
