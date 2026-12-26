import type { Fact } from "@/lib/ask/facts";

const PICKED = 8;

/** Words that say nothing about the subject of a question. */
const FILLER = new Set(
  "a about an and ankit any are best as at be been build built can come could did do does done ever for from get give good has have he her hers him his how i in is it its kind know known like made make me more most much my of on one or our out please project say she should show some tell than that the their them then there these they thing this to use used using want was we were what when where which who whom why will with work worked working would you your"
    .split(" ")
    .map(stem),
);

const SAME: Record<string, string> = {
  postgres: "postgresql",
  psql: "postgresql",
  cv: "resume",
  mail: "email",
  phone: "contact",
  call: "contact",
  reach: "contact",
  hiring: "hire",
  company: "job",
  employer: "job",
  employed: "job",
  now: "present",
  current: "present",
  currently: "present",
  internship: "intern",
  university: "college",
  study: "education",
  studied: "education",
  tech: "skill",
  technology: "skill",
  frontend: "react",
  wrong: "mistake",
  failed: "mistake",
  failure: "mistake",
  concurrent: "concurrency",
  llm: "model",
};

function stem(word: string): string {
  return word.length > 3
    ? word.replace(/(?:ies|s)$/, (e) => (e === "ies" ? "y" : ""))
    : word;
}

function words(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9][a-z0-9+#.]*/g) ?? []).map((w) => {
    const word = w.replace(/\.+$/, "");
    return stem(SAME[word] ?? word);
  });
}

/**
 * The facts that share the rarest words with the question. A question without
 * any subject ("who is Ankit?") gets the first ones, which introduce Ankit.
 * One that names nothing we know gets none, and then no model is asked.
 */
export function pickFacts(question: string, facts: Fact[]): Fact[] {
  const asked = new Set(words(question).filter((w) => !FILLER.has(w)));
  if (asked.size === 0) return facts.slice(0, 4);

  const vocabulary = facts.map((f) => new Set(words(`${f.label} ${f.text}`)));
  const weight = new Map(
    [...asked].map((word) => {
      const found = vocabulary.filter((v) => v.has(word)).length;
      return [word, found === 0 ? 0 : 1 / found] as const;
    }),
  );
  return facts
    .map((fact, i) => ({
      fact,
      score: [...asked].reduce(
        (sum, word) =>
          vocabulary[i].has(word) ? sum + (weight.get(word) ?? 0) : sum,
        0,
      ),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, PICKED)
    .map(({ fact }) => fact);
}
