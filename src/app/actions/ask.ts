"use server";

import { headers } from "next/headers";
import { answerOnce, loadFacts } from "@/lib/ask/cached-answer";
import type { Fact } from "@/lib/ask/facts";
import { mayAsk } from "@/lib/ask/limits";
import { pickFacts } from "@/lib/ask/pick";
import type { AskAnswer } from "@/types/content";

const MAX_QUESTION = 200;
const MAX_FACT = 320;

const sourcesOf = (facts: Fact[]) => [
  ...new Map(facts.map(({ label, href }) => [href, { label, href }])).values(),
];

/** The first whole sentences of a text that fit into a few lines. */
function shorten(text: string): string {
  if (text.length <= MAX_FACT) return text;
  const end = text.lastIndexOf(". ", MAX_FACT);
  return end > 0 ? text.slice(0, end + 1) : `${text.slice(0, MAX_FACT)}…`;
}

const NOTHING: AskAnswer = {
  text: "I have no fact about that. Try a project, a technology, or one of these pages.",
  note: "Only facts from this site are used.",
  sources: [
    { label: "Projects", href: "/projects" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
};

/** The facts themselves, for when no worded answer can be shown. */
function plainAnswer(facts: Fact[], note: string, before = ""): AskAnswer {
  if (facts.length === 0) return { ...NOTHING, note };
  const shown = facts.slice(0, 2);
  return {
    text: before + shown.map((fact) => shorten(fact.text)).join("\n\n"),
    note,
    sources: sourcesOf(shown),
  };
}

/** The same question in another spelling is the same question. */
const normalize = (question: string) =>
  question
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[\s?!.]+$/, "");

async function visitorAddress(): Promise<string> {
  const head = await headers();
  // Vercel sets the first one itself; a visitor cannot choose it.
  return (
    head.get("x-vercel-forwarded-for") ??
    head.get("x-forwarded-for")?.split(",")[0] ??
    "unknown"
  );
}

/**
 * Answers a visitor's question about Ankit. Code picks the facts from the
 * database, a model words them, and code checks the wording. Without a checked
 * answer the closest facts themselves are shown.
 */
export async function askAboutWork(question: unknown): Promise<AskAnswer> {
  const asked = typeof question === "string" ? normalize(question.trim()) : "";
  if (asked.length < 3 || asked.length > MAX_QUESTION) {
    return {
      ...NOTHING,
      text: `Ask one question of at most ${MAX_QUESTION} characters, for example: ask how does TicketLedger prevent double bookings?`,
    };
  }

  const closest = async () => pickFacts(asked, (await loadFacts()).facts);
  try {
    const allowed = await mayAsk(await visitorAddress());
    if (allowed !== "yes") {
      return plainAnswer(
        await closest(),
        allowed === "visitor"
          ? "Your questions for the model are used up for today. This is what the site itself says."
          : "The model's budget for today is used up. This is what the site itself says.",
      );
    }

    const result = await answerOnce(asked);
    if (!result.ok) throw new Error(result.reason);
    if (result.answer === null) {
      return plainAnswer(
        result.used,
        "Only facts from this site are used.",
        "I have no fact about that. What comes closest:\n\n",
      );
    }
    return {
      text: result.answer,
      note: `Worded by ${result.model}. Code checked the numbers and names against the sources.`,
      sources: sourcesOf(result.used),
    };
  } catch (error) {
    console.error(
      JSON.stringify({ event: "ask_failed", reason: String(error) }),
    );
    return plainAnswer(
      await closest(),
      "No model gave a checked answer in time. This is what the site itself says.",
    );
  }
}
