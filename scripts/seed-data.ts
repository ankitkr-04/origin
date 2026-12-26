export { projects } from "./seed-projects";
export { articles, lessons } from "./seed-writing";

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
    company: "Tata Consultancy Services",
    role: "Systems Engineer",
    period: "Oct 2026 — Present",
    summary: "",
    highlights: [],
  },
  {
    company: "ControlShift Talent",
    role: "Web Engineer Intern",
    period: "Feb 2025 — May 2025",
    summary:
      "Worked in a team on a hiring platform with a live AI interviewer.",
    highlights: [
      "Built a WebRTC signaling server and a WebSocket layer with heartbeats, room management and reconnection for live video interviews.",
      "Moved blocking email sending to background job queues with retries and dead-letter handling.",
      "Developed 30+ REST endpoints with input validation and one error format.",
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
    "I build backends that stay correct when everything happens at once.",
  headlineParts: [
    "I build ",
    "backends that stay correct",
    " when everything happens at once.",
  ],
  positioning:
    "Full-stack engineer, mostly backend. I work in Java, Spring Boot and PostgreSQL, build the front end in React and Next.js, and add AI features that code checks before anyone reads them.",
  location: "India",
  education: "B.Tech CSE · LNCT Bhopal · 2026",
  email: "ak0182274@gmail.com",
  githubUrl: "https://github.com/ankitkr-04",
  githubHandle: "ankitkr-04",
  leetcodeHandle: "ankitkr_04",
  codeforcesHandle: "Ankit_Kr04",
  aboutNarrative: [
    "I like problems that only show up under pressure: two people buying the same seat, a payment that arrives too late, an AI answer that has to be checked before anyone reads it.",
    "Most days that means Java, Spring Boot and PostgreSQL, with React and Next.js on top. I also go lower when I want to know why something is slow, which is how I ended up writing a Redis-compatible server and a storage engine.",
    "I learn by building the thing, measuring it, and writing down where I was wrong. Away from work I solve contest problems (Codeforces Expert) and play chess.",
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
    detail: "B.Tech CSE, graduated 2026",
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
    label: "Full-Stack Engineer",
    fileUrl: "/resume/ankit-resume-2026-12-full-stack.pdf",
    focusAreas: ["Java", "React and Next.js", "PostgreSQL"],
    isCurrent: true,
    updatedAt: new Date("2026-12-26T00:00:00Z"),
  },
  {
    label: "Backend Engineer (Java)",
    fileUrl: "/resume/ankit-resume-2026-12-backend-java.pdf",
    focusAreas: ["Spring Boot", "PostgreSQL", "Concurrency"],
    isCurrent: false,
    updatedAt: new Date("2026-12-26T00:00:00Z"),
  },
  {
    label: "AI Software Engineer",
    fileUrl: "/resume/ankit-resume-2026-12-ai-engineer.pdf",
    focusAreas: ["LLM features", "Python", "Validation"],
    isCurrent: false,
    updatedAt: new Date("2026-12-26T00:00:00Z"),
  },
  {
    label: "C++ Software Engineer",
    fileUrl: "/resume/ankit-resume-2026-12-cpp.pdf",
    focusAreas: ["C++26", "Concurrency", "Linux"],
    isCurrent: false,
    updatedAt: new Date("2026-12-26T00:00:00Z"),
  },
];

export const skills = [
  { category: "Backend", name: "Java" },
  { category: "Backend", name: "Spring Boot" },
  { category: "Backend", name: "REST APIs" },
  { category: "Backend", name: "WebSocket" },
  { category: "Backend", name: "WebRTC" },
  { category: "Backend", name: "Server-Sent Events" },
  { category: "Backend", name: "JWT" },
  { category: "Backend", name: "Webhooks" },

  { category: "Frontend", name: "TypeScript" },
  { category: "Frontend", name: "React" },
  { category: "Frontend", name: "Next.js" },
  { category: "Frontend", name: "Tailwind CSS" },
  { category: "Frontend", name: "Three.js" },

  { category: "Data", name: "PostgreSQL" },
  { category: "Data", name: "SQL" },
  { category: "Data", name: "Redis" },
  { category: "Data", name: "Flyway" },
  { category: "Data", name: "Drizzle" },
  { category: "Data", name: "Polars" },

  { category: "AI", name: "Python" },
  { category: "AI", name: "Gemini API" },
  { category: "AI", name: "RAG" },
  { category: "AI", name: "LangChain" },
  { category: "AI", name: "vLLM" },
  { category: "AI", name: "llama.cpp" },
  { category: "AI", name: "Output validation" },

  { category: "Tools and lower level", name: "Docker" },
  { category: "Tools and lower level", name: "Linux" },
  { category: "Tools and lower level", name: "AWS" },
  { category: "Tools and lower level", name: "Azure" },
  { category: "Tools and lower level", name: "Git" },
  { category: "Tools and lower level", name: "Testcontainers" },
  { category: "Tools and lower level", name: "k6" },
  { category: "Tools and lower level", name: "C++" },
  { category: "Tools and lower level", name: "Rust" },
  { category: "Tools and lower level", name: "CMake" },
  { category: "Tools and lower level", name: "perf" },
];
