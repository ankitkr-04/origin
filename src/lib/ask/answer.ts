import { findUngrounded } from "@/lib/ask/check";
import type { Fact } from "@/lib/ask/facts";
import { type FirstGood, firstGood } from "@/lib/ask/first-good";
import { askModel } from "@/lib/ask/model";

const PATIENCE = { nextAfterMs: 2_000, giveUpAfterMs: 9_000 };

/** Checked words, or no answer and the facts that come closest. */
export interface Worded {
  answer: string | null;
  used: Fact[];
}

/**
 * Lets one model word the facts and checks the result. Throws when the model
 * fails or says something that does not stand in the facts.
 */
export async function wordWith(
  model: string,
  question: string,
  facts: Fact[],
  projectNames: string[],
  signal?: AbortSignal,
): Promise<Worded> {
  const reply = await askModel(model, question, facts, signal);
  const used = facts.filter((fact) => reply.facts.includes(fact.id));
  if (!reply.answered) return { answer: null, used: used.slice(0, 2) };
  if (used.length === 0) throw new Error("named no source");
  const invented = findUngrounded(reply.answer, used, projectNames, facts);
  if (invented) throw new Error(`not in the facts: ${invented}`);
  return { answer: reply.answer.trim(), used };
}

/** The first checked answer of the models, asked in their order. */
export function wordAnswer(
  models: string[],
  question: string,
  facts: Fact[],
  projectNames: string[],
): Promise<FirstGood<Worded>> {
  return firstGood(
    models,
    (model, signal) => wordWith(model, question, facts, projectNames, signal),
    PATIENCE,
  );
}
