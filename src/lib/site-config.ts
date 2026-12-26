import { env } from "./env";

export const siteConfig = {
  /** Shown on the share image. */
  role: "Full-stack engineer, mostly backend",
  shareText: "Java, Spring Boot and PostgreSQL. React and Next.js on top.",
  keywords: [
    "systems engineer",
    "backend engineer",
    "storage engine",
    "C++",
    "Java",
    "concurrency",
  ],
  url: env.NEXT_PUBLIC_SITE_URL,
} as const;
