import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import type {
  HardCase,
  ProjectNumber,
  ProjectStatus,
  ProjectTier,
} from "@/types/content";

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).defaultNow().notNull();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull();

/**
 * Portfolio projects — one row per case study. `slug` is the natural key and
 * the public URL segment (/projects/[slug]).
 */
export const projects = pgTable(
  "projects",
  {
    slug: varchar("slug", { length: 64 }).primaryKey(),
    name: text("name").notNull(),
    /** Display tier: flagship rows get the wide editorial layout */
    tier: varchar("tier", { length: 16 }).$type<ProjectTier>().notNull(),
    status: varchar("status", { length: 16 }).$type<ProjectStatus>().notNull(),
    year: varchar("year", { length: 8 }).notNull(),
    stack: text("stack").notNull(),
    tagline: text("tagline").notNull(),
    summary: text("summary").notNull(),
    /** Long-form case-study paragraphs, in reading order */
    story: text("story").array().notNull(),
    highlights: text("highlights").array().notNull(),
    /** Read only by releases before January 2027. Drop it after the next one. */
    metrics: text("metrics").array().notNull().default([]),
    /** Figures with their conditions and a link to the proof */
    numbers: jsonb("numbers").$type<ProjectNumber[]>().notNull().default([]),
    hardCases: jsonb("hard_cases").$type<HardCase[]>().notNull().default([]),
    /** What it does not do, in the owner's words */
    limits: text("limits").array().notNull().default([]),
    repoUrl: text("repo_url").notNull(),
    demoUrl: text("demo_url"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("projects_tier_sort_idx").on(t.tier, t.sortOrder)],
);

export const achievements = pgTable("achievements", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  value: text("value").notNull(),
  context: text("context").notNull(),
  note: text("note").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const experiences = pgTable("experiences", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  company: text("company").notNull(),
  role: text("role").notNull(),
  period: text("period").notNull(),
  summary: text("summary").notNull(),
  highlights: text("highlights").array().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const certifications = pgTable("certifications", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  title: text("title").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const skills = pgTable("skills", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  category: text("category").notNull(),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export type ProjectRow = typeof projects.$inferSelect;
export type AchievementRow = typeof achievements.$inferSelect;
export type ExperienceRow = typeof experiences.$inferSelect;
export type CertificationRow = typeof certifications.$inferSelect;
export type SkillRow = typeof skills.$inferSelect;

export const identity = pgTable("identity", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  headline: text("headline").notNull(),
  headlineParts: text("headline_parts").array().notNull(),
  positioning: text("positioning").notNull(),
  location: text("location").notNull(),
  email: text("email").notNull(),
  githubUrl: text("github_url").notNull(),
  githubHandle: text("github_handle").notNull(),
  leetcodeHandle: text("leetcode_handle").notNull(),
  codeforcesHandle: text("codeforces_handle").notNull(),
  aboutNarrative: text("about_narrative").array().notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const socialLinks = pgTable("social_links", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  label: text("label").notNull(),
  href: text("href").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const educations = pgTable("educations", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  degree: text("degree").notNull(),
  institution: text("institution").notNull(),
  period: text("period").notNull(),
  cgpa: text("cgpa").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const achievementStats = pgTable("achievement_stats", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  value: text("value").notNull(),
  label: text("label").notNull(),
  detail: text("detail"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export type IdentityRow = typeof identity.$inferSelect;
export type SocialLinkRow = typeof socialLinks.$inferSelect;
export type EducationRow = typeof educations.$inferSelect;
export type AchievementStatRow = typeof achievementStats.$inferSelect;

export const resumes = pgTable(
  "resumes",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    label: text("label").notNull(),
    fileUrl: text("file_url").notNull(),
    focusAreas: text("focus_areas").array().notNull(),
    isPublic: boolean("is_public").notNull().default(true),
    isCurrent: boolean("is_current").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("resumes_one_current_idx")
      .on(t.isCurrent)
      .where(sql`${t.isCurrent} = true`),
  ],
);

export type ResumeRow = typeof resumes.$inferSelect;

/** What was believed, measured and changed: the /lessons page. */
export const lessons = pgTable("lessons", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  projectSlug: varchar("project_slug", { length: 64 }).notNull(),
  title: text("title").notNull(),
  believed: text("believed").notNull(),
  measured: text("measured").notNull(),
  changed: text("changed").notNull(),
  sourceUrl: text("source_url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** Shown when the Medium feed cannot be read. */
export const articles = pgTable("articles", {
  url: text("url").primaryKey(),
  title: text("title").notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/**
 * How often the terminal's `ask` was used on a day. `visitor` is a hash that
 * changes daily, or "everyone" for the daily budget. Old days are deleted.
 */
export const askUsage = pgTable(
  "ask_usage",
  {
    day: varchar("day", { length: 10 }).notNull(),
    visitor: varchar("visitor", { length: 64 }).notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.visitor] })],
);
