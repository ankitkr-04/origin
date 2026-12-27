import type { Fact } from "@/lib/ask/facts";

const MAX_ANSWER = 700;

const ALWAYS_ALLOWED = new Set(["I", "Ankit"]);

const MONTH =
  /^(?:January|February|March|April|June|July|August|September|October|November|December)$/;

const NUMBER_WORDS: Record<string, string> = {
  two: "2",
  twice: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  ten: "10",
  dozen: "12",
  hundred: "100",
  thousand: "1000",
  million: "1000000",
  billion: "1000000000",
};

function numbersIn(text: string): Set<string> {
  const digits = (text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) =>
    n.replace(/,/g, ""),
  );
  const spelled = (text.toLowerCase().match(/[a-z]+/g) ?? []).flatMap(
    (word) => NUMBER_WORDS[word] ?? [],
  );
  return new Set([...digits, ...spelled]);
}

/** Names inside a sentence: words with a capital that do not start it. */
function namesIn(text: string): string[] {
  return (
    text
      .split(/(?<=[.!?:])\s+/)
      .flatMap((sentence) => sentence.split(/\s+/).slice(1))
      .map((word) => word.replace(/^[^\p{L}\d]+|[^\p{L}\d+#]+$/gu, ""))
      .map((word) => word.replace(/['’]s$/, ""))
      // The facts say "Oct 2026".
      .map((word) => (MONTH.test(word) ? word.slice(0, 3) : word))
      .filter((word) => /\p{Lu}/u.test(word) && !ALWAYS_ALLOWED.has(word))
  );
}

/**
 * The first thing in the answer that does not stand in the facts, or null.
 * Numbers and projects must be in the facts it names as its source, other names
 * in any fact it got. The model only words an answer; this decides if it is shown.
 */
export function findUngrounded(
  answer: string,
  facts: Fact[],
  projectNames: string[],
  given: Fact[] = facts,
): string | null {
  if (!answer.trim()) return "no text";
  if (answer.length > MAX_ANSWER) return "too long";
  if (/https?:|www\.|@|[<>`]/i.test(answer)) return "a link or markup";

  const textOf = (from: Fact[]) =>
    from.map((fact) => `${fact.label} ${fact.text}`).join("\n");
  const source = textOf(facts);
  const allowed = numbersIn(source);
  const said = answer.toLowerCase();
  const known = textOf(given).toLowerCase();

  return (
    [...numbersIn(answer)].find((number) => !allowed.has(number)) ??
    projectNames.find(
      (name) =>
        said.includes(name.toLowerCase()) &&
        !source.toLowerCase().includes(name.toLowerCase()),
    ) ??
    namesIn(answer).find((name) => !known.includes(name.toLowerCase())) ??
    null
  );
}
