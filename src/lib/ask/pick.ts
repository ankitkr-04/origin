import type { Fact } from "@/lib/ask/facts";

const PICKED = 8;
const SENT_BESIDE_CARD = 4;

/** Words that say nothing about the subject of a question. */
const FILLER = new Set(
  "a about an and background bio hello hey hi himself introduce introduction me myself overview person portfolio profile self someone summary thank yourself ankit any are best as at be been build built can come could did do does done ever for from get give good has have he her hers him his how i in is it its kind know known like made make me more most much my of on one or our out please say she should show some tell than that the their them then there these they thing this to use used using want was we were what when where which who whom why will with work worked working would you your"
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
  weakness: "mistake",
  weaknesses: "mistake",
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
    return stem(SAME[word] ?? SAME[stem(word)] ?? word);
  });
}

/**
 * The facts that share the rarest words with the question, then the ones that
 * introduce Ankit, because a question is often broader than its words. A
 * question without any subject ("who is Ankit?") gets only the introduction.
 * One that names nothing we know gets none, and then no model is asked.
 */
export function pickFacts(question: string, facts: Fact[]): Fact[] {
  const spoken = words(question);
  const asked = new Set([
    ...spoken.filter((w) => !FILLER.has(w)),
    // "strata db" means StrataDB
    ...spoken.slice(1).map((word, i) => spoken[i] + word),
  ]);
  // "What has Ankit built?" has no subject, but its small words show the way.
  const said = new Set(words(question));
  const shared = (fact: Fact) =>
    new Set(words(fact.text).filter((word) => said.has(word))).size;
  const intro = facts
    .filter((fact) => fact.intro)
    .sort((a, b) => shared(b) - shared(a));
  const vocabulary = facts.map((f) => new Set(words(`${f.label} ${f.text}`)));
  if (spoken.every((word) => FILLER.has(word))) return intro;
  const weight = new Map(
    [...asked].map((word) => {
      const count = vocabulary.filter((v) => v.has(word)).length;
      return [word, count === 0 ? 0 : 1 / count] as const;
    }),
  );
  const found = facts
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
  return found.length === 0 ? [] : [...new Set([...found, ...intro])];
}

/**
 * What a model gets: the card about Ankit, with which it understands questions
 * in any words, and the few facts that share words with this question.
 */
export function factsToSend(question: string, facts: Fact[]): Fact[] {
  return [
    ...facts.filter((fact) => fact.card),
    ...pickFacts(question, facts)
      .filter((fact) => !fact.card)
      .slice(0, SENT_BESIDE_CARD),
  ];
}
