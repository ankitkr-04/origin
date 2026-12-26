"use server";

import { headers } from "next/headers";
import { getIdentity } from "@/db/identity";
import {
  getEducation,
  getExperiences,
  getSkills,
  getStoredStats,
} from "@/db/profile";
import { getProjects } from "@/db/projects";
import { getResumes } from "@/db/resume";
import { getLessons } from "@/db/writing";
import { isGrounded } from "@/lib/ask/check";
import { buildFacts, type Fact } from "@/lib/ask/facts";
import { mayAsk } from "@/lib/ask/limits";
import { wordAnswer } from "@/lib/ask/model";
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

/** The facts themselves, for when no worded answer can be shown. */
function plainAnswer(facts: Fact[], note: string): AskAnswer {
  const shown = facts.slice(0, 2);
  return {
    text: shown.map((fact) => shorten(fact.text)).join("\n\n"),
    note,
    sources: sourcesOf(shown),
  };
}

const NOTHING: AskAnswer = {
  text: "I have no fact about that. Try a project, a technology, or one of these pages.",
  note: "Fixed answer, no model asked.",
  sources: [
    { label: "Projects", href: "/projects" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
};

/**
 * Answers a visitor's question about Ankit's work. Code picks the facts from
 * the database, a model words them, and code checks the wording. Anything
 * doubtful is replaced by the facts themselves.
 */
export async function askAboutWork(question: unknown): Promise<AskAnswer> {
  const asked = typeof question === "string" ? question.trim() : "";
  if (asked.length < 3 || asked.length > MAX_QUESTION) {
    return {
      ...NOTHING,
      text: `Ask one question of at most ${MAX_QUESTION} characters, for example: ask how does TicketLedger prevent double bookings?`,
    };
  }

  const [
    identity,
    projects,
    experiences,
    education,
    skills,
    resumes,
    stats,
    lessons,
  ] = await Promise.all([
    getIdentity(),
    getProjects(),
    getExperiences(),
    getEducation(),
    getSkills(),
    getResumes(),
    getStoredStats(),
    getLessons(),
  ]);
  const facts = pickFacts(
    asked,
    buildFacts({
      identity,
      projects,
      experiences,
      education,
      skills,
      resumes,
      stats,
      lessons,
    }),
  );
  if (facts.length === 0) return NOTHING;

  try {
    const head = await headers();
    // Vercel sets this one itself; a visitor cannot choose it.
    const address =
      head.get("x-vercel-forwarded-for") ??
      head.get("x-forwarded-for")?.split(",")[0] ??
      "unknown";
    const allowed = await mayAsk(address);
    if (allowed !== "yes") {
      return plainAnswer(
        facts,
        allowed === "visitor"
          ? "Your questions for the model are used up for today. These are the closest facts."
          : "The model's budget for today is used up. These are the closest facts.",
      );
    }

    const worded = await wordAnswer(asked, facts);
    if (!worded.answered) {
      return {
        text: "I have no fact that answers this. These pages come closest.",
        note: "Gemini found no answer in the facts, so none is shown.",
        sources: sourcesOf(facts.slice(0, 4)),
      };
    }
    const used = facts.filter((fact) => worded.facts.includes(fact.id));
    const names = projects.map((project) => project.name);
    if (used.length === 0 || !isGrounded(worded.answer, used, names)) {
      console.warn(JSON.stringify({ event: "ask_answer_rejected" }));
      return plainAnswer(
        facts,
        "The model's wording did not pass the check. These are the facts.",
      );
    }
    return {
      text: worded.answer.trim(),
      note: "Worded by Gemini. Code checked the numbers and names against the sources.",
      sources: sourcesOf(used),
    };
  } catch (error) {
    console.error(
      JSON.stringify({ event: "ask_failed", reason: String(error) }),
    );
    return plainAnswer(
      facts,
      "The model cannot be reached. These are the closest facts.",
    );
  }
}
