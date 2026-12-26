import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set");
}

/**
 * The driver sends queries with `fetch`. Next would keep those responses on
 * disk between builds, and a release could show old content. The functions with
 * "use cache" are the only cache.
 */
const client = neon(databaseUrl, { fetchOptions: { cache: "no-store" } });

export const db = drizzle(client, { schema });
