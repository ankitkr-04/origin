export interface RolePage {
  /** The last part of the address, /for/<slug>. */
  slug: string;
  title: string;
  sentence: string;
  projects: string[];
  /** Labels in the `achievementStats` of the seed, or the start of them. */
  stats: string[];
  /** Label of the resume in the seed. */
  resume: string;
}

/** One page for each kind of job. The link goes into the application. */
export const rolePages: RolePage[] = [
  {
    slug: "backend",
    title: "Backend engineer",
    sentence:
      "I build backends in Java, Spring Boot and PostgreSQL that stay correct when everything happens at once.",
    projects: ["ticketledger", "axiom", "stratadb"],
    stats: ["TCS CodeVita", "Codeforces", "Oracle Cloud"],
    resume: "Backend Engineer (Java)",
  },
  {
    slug: "full-stack",
    title: "Full-stack engineer",
    sentence:
      "I build the backend in Java, Spring Boot and PostgreSQL, and the front end in React and Next.js.",
    projects: ["ticketledger", "ankitkr-dev", "candidate-ranker"],
    stats: ["TCS CodeVita", "Codeforces", "Oracle Cloud"],
    resume: "Full-Stack Engineer",
  },
  {
    slug: "ai",
    title: "AI engineer",
    sentence:
      "I build AI features where the model does only what it is good at, and code checks the answer before anyone reads it.",
    projects: ["candidate-ranker", "verdict", "tomato-live"],
    stats: ["TCS CodeVita", "Codeforces", "CGPA"],
    resume: "AI Software Engineer",
  },
  {
    slug: "cpp",
    title: "C++ engineer",
    sentence:
      "I write C++ close to the memory: lock-free structures, a write-ahead log, and benchmarks that I correct when they are wrong.",
    projects: ["stratadb", "axiom", "ticketledger"],
    stats: ["TCS CodeVita", "Codeforces", "CGPA"],
    resume: "C++ Software Engineer",
  },
];

export function findRole(slug: string): RolePage | undefined {
  return rolePages.find((role) => role.slug === slug);
}
