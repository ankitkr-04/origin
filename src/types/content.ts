/** Shared view models for portfolio content. */

export type ProjectTier = "flagship" | "notable" | "archive";
export type ProjectStatus = "active" | "stable";

/** A figure that can be checked. Without a source it is not shown. */
export interface ProjectNumber {
  value: string;
  label: string;
  /** Machine, setup and what exactly was counted. */
  conditions: string;
  sourceUrl: string;
}

export interface HardCase {
  case: string;
  whatHappens: string;
}

export interface Project {
  slug: string;
  name: string;
  tier: ProjectTier;
  status: ProjectStatus;
  year: string;
  stack: string;
  tagline: string;
  /** Card-length copy. */
  summary: string;
  /** Long-form paragraphs for the detail view. */
  story: string[];
  highlights: string[];
  numbers: ProjectNumber[];
  hardCases: HardCase[];
  limits: string[];
  repoUrl: string;
  demoUrl?: string;
}

export interface Lesson {
  projectSlug: string;
  title: string;
  believed: string;
  measured: string;
  changed: string;
  sourceUrl: string;
}

export interface Article {
  title: string;
  url: string;
  publishedAt: Date;
}

export interface Experience {
  company: string;
  role: string;
  period: string;
  summary: string;
  highlights: string[];
}

export interface Resume {
  /** The role it is written for. */
  label: string;
  fileUrl: string;
  focusAreas: string[];
  /** Older versions for the same role, newest first. */
  earlier: { fileUrl: string; focus: string; date: Date }[];
}

export interface AchievementStat {
  value: string;
  label: string;
  detail?: string;
}

export interface Achievement {
  value: string;
  context: string;
  note: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface Identity {
  name: string;
  headline: string;
  headlineParts: string[];
  positioning: string;
  location: string;
  email: string;
  githubUrl: string;
  githubHandle: string;
  leetcodeHandle: string;
  codeforcesHandle: string;
  aboutNarrative: string[];
}

export interface Education {
  degree: string;
  institution: string;
  period: string;
  cgpa: string;
}

/** Null means that the provider could not be reached. */
export interface SolvedCounts {
  leetcodeSolved: number | null;
  codeforcesSolved: number | null;
}

/** What the terminal's `ask` shows. */
export interface AskAnswer {
  text: string;
  /** Where the wording comes from. */
  note: string;
  sources: { label: string; href: string }[];
}

/** Times are ISO strings; null means unknown. */
export interface SiteStatus {
  commit: string | null;
  builtAt: string | null;
  githubCheckedAt: string | null;
  databaseMs: number | null;
}
