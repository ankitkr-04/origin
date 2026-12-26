/**
 * Writes scripts/seed-data.ts (and the files it exports from) to the database in one transaction.
 *
 *   pnpm seed                 write to the development database in .env
 *   pnpm seed --live          write to the live database in .env.production
 *   add --diff to either      show what would change, write nothing
 *
 * Only what differs is written, so `updated_at` (used by the sitemap) moves
 * only for content that really changed.
 */
import { isDeepStrictEqual } from "node:util";
import type { BatchItem } from "drizzle-orm/batch";
import type { PgTable } from "drizzle-orm/pg-core";

const flags = new Set(process.argv.slice(2));
process.loadEnvFile(flags.has("--live") ? ".env.production" : ".env");

type Row = Record<string, unknown>;

/** Compares only the fields the seed sets; the database adds ids and dates. */
function sameFields(current: Row, wanted: Row): boolean {
  return Object.entries(wanted).every(([key, value]) =>
    isDeepStrictEqual(current[key], value),
  );
}

function sameRows(current: Row[], wanted: Row[]): boolean {
  return (
    current.length === wanted.length &&
    wanted.every((row) => current.some((other) => sameFields(other, row)))
  );
}

const show = (value: unknown) => JSON.stringify(value) ?? "nothing";

/** Prints each changed field; a missing side means the row is new or gone. */
function printChange(name: string, current?: Row, wanted?: Row) {
  if (!current) return console.log(`+ ${name}\n    ${show(wanted)}`);
  if (!wanted) return console.log(`- ${name}\n    ${show(current)}`);
  console.log(`~ ${name}`);
  for (const [key, value] of Object.entries(wanted)) {
    if (isDeepStrictEqual(current[key], value)) continue;
    console.log(`    ${key}\n      - ${show(current[key])}`);
    console.log(`      + ${show(value)}`);
  }
}

async function main() {
  const database = new URL(process.env.DATABASE_URL ?? "").pathname.slice(1);
  const writes = !flags.has("--diff");
  if (database.endsWith("_dev") === flags.has("--live")) {
    throw new Error(
      `"${database}" does not fit. The database in .env must end in _dev; the one in .env.production is used with --live.`,
    );
  }

  const { eq } = await import("drizzle-orm");
  const { db } = await import("@/db");
  const schema = await import("@/db/schema");
  const seed = await import("./seed-data");

  const ordered = <T extends object>(rows: T[]) =>
    rows.map((row, sortOrder) => ({ ...row, sortOrder }));
  const { education: _education, ...identity } = seed.identity;

  const statements: BatchItem<"pg">[] = [];

  const projects = ordered(seed.projects).map((project) => ({
    ...project,
    demoUrl: project.demoUrl ?? null,
  }));
  const storedProjects = await db.select().from(schema.projects);
  for (const project of projects) {
    const stored = storedProjects.find((row) => row.slug === project.slug);
    if (stored && sameFields(stored, project)) continue;
    printChange(`project ${project.slug}`, stored, project);
    statements.push(
      db
        .insert(schema.projects)
        .values(project)
        .onConflictDoUpdate({
          target: schema.projects.slug,
          set: { ...project, updatedAt: new Date() },
        }),
    );
  }
  for (const stored of storedProjects) {
    if (projects.some((project) => project.slug === stored.slug)) continue;
    printChange(`project ${stored.slug}`, stored);
    statements.push(
      db.delete(schema.projects).where(eq(schema.projects.slug, stored.slug)),
    );
  }

  // Small tables without a natural key: replaced as a whole when they differ.
  async function replace<T extends PgTable>(
    table: T,
    name: string,
    rows: T["$inferInsert"][],
  ) {
    const stored: Row[] = await db.select().from(table as PgTable);
    if (sameRows(stored, rows)) return;
    for (const row of stored) {
      if (!rows.some((wanted) => sameFields(row, wanted))) {
        printChange(name, row);
      }
    }
    for (const row of rows) {
      if (!stored.some((current) => sameFields(current, row))) {
        printChange(name, undefined, row);
      }
    }
    statements.push(db.delete(table), db.insert(table).values(rows));
  }

  await replace(schema.identity, "identity", [identity]);
  await replace(
    schema.achievements,
    "achievements",
    ordered(seed.achievements),
  );
  await replace(
    schema.achievementStats,
    "stats",
    ordered(seed.achievementStats),
  );
  await replace(schema.experiences, "experiences", ordered(seed.experiences));
  await replace(schema.educations, "education", ordered([seed.education]));
  await replace(
    schema.certifications,
    "certifications",
    ordered(seed.certifications.map((title) => ({ title }))),
  );
  await replace(schema.socialLinks, "social links", ordered(seed.socialLinks));
  await replace(schema.skills, "skills", ordered(seed.skills));
  await replace(schema.resumes, "resumes", seed.resumes);
  await replace(schema.lessons, "lessons", ordered(seed.lessons));
  await replace(schema.articles, "articles", seed.articles);

  const [first, ...others] = statements;
  if (!first) return console.log(`"${database}" is up to date.`);
  if (!writes) return console.log(`\nNothing written to "${database}".`);
  await db.batch([first, ...others]);
  console.log(`\nWritten to "${database}".`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
