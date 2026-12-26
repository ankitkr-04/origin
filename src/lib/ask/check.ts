import type { Fact } from "@/lib/ask/facts";

const MAX_ANSWER = 700;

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
  return text
    .split(/(?<=[.!?:])\s+/)
    .flatMap((sentence) => sentence.split(/\s+/).slice(1))
    .map((word) => word.replace(/^[^\p{L}\d]+|[^\p{L}\d+#]+$/gu, ""))
    .map((word) => word.replace(/['’]s$/, ""))
    .filter((word) => /\p{Lu}/u.test(word) && word !== "I");
}

/**
 * Whether every number, project and name in the answer stands in the facts it
 * was given. The model only words an answer; this decides if it is shown.
 */
export function isGrounded(
  answer: string,
  facts: Fact[],
  projectNames: string[],
): boolean {
  if (!answer.trim() || answer.length > MAX_ANSWER) return false;
  if (/https?:|www\.|@|[<>`]/i.test(answer)) return false;

  const text = facts.map((fact) => `${fact.label} ${fact.text}`).join("\n");
  const lower = text.toLowerCase();

  const allowed = numbersIn(text);
  for (const number of numbersIn(answer)) {
    if (!allowed.has(number)) return false;
  }
  for (const name of projectNames) {
    const mentioned = answer.toLowerCase().includes(name.toLowerCase());
    if (mentioned && !lower.includes(name.toLowerCase())) return false;
  }
  return namesIn(answer).every((name) => lower.includes(name.toLowerCase()));
}
