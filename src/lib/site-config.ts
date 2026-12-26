import { env } from "./env";

export const siteConfig = {
  /** Shown on the share image. */
  role: "Full-stack engineer, mostly backend",
  shareText: "Java, Spring Boot and PostgreSQL. React and Next.js on top.",
  keywords: [
    "full-stack engineer",
    "backend engineer",
    "Java",
    "Spring Boot",
    "PostgreSQL",
    "React",
    "Next.js",
    "AI engineer",
  ],
  url: env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, ""),
} as const;
