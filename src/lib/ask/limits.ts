import { createHash } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { askUsage } from "@/db/schema";
import { env } from "@/lib/env";

/** Questions a day. The free models together allow more than this. */
const PER_VISITOR = 30;
const FOR_EVERYONE = 800;
const EVERYONE = "everyone";

async function countOne(day: string, visitor: string): Promise<number> {
  const [row] = await db
    .insert(askUsage)
    .values({ day, visitor, count: 1 })
    .onConflictDoUpdate({
      target: [askUsage.day, askUsage.visitor],
      set: { count: sql`${askUsage.count} + 1` },
    })
    .returning({ count: askUsage.count });
  return row.count;
}

/**
 * Counts this question and says whether the model may be asked. The address is
 * stored only as a hash that changes every day, and old days are deleted.
 */
export async function mayAsk(
  address: string,
): Promise<"yes" | "visitor" | "everyone"> {
  const day = new Date().toISOString().slice(0, 10);
  const visitor = createHash("sha256")
    .update(`${day} ${address} ${env.GEMINI_API_KEY}`)
    .digest("hex");

  if ((await countOne(day, visitor)) > PER_VISITOR) return "visitor";
  const total = await countOne(day, EVERYONE);
  if (total === 1) await db.delete(askUsage).where(lt(askUsage.day, day));
  return total > FOR_EVERYONE ? "everyone" : "yes";
}
