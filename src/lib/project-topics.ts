/**
 * What somebody would search for, added to the title of a project page. The
 * other projects say it with their name.
 */
const TOPICS: Record<string, string> = {
  ticketledger: "Java booking backend",
  "candidate-ranker": "AI ranking pipeline",
  axiom: "Redis-compatible server in Java",
  stratadb: "C++26 storage engine",
  "tomato-live": "food delivery backend",
  verdict: "AI agent that checks answers",
  hyperlinkr: "URL shortener in Rust",
};

export function projectTitle({ slug, name }: { slug: string; name: string }) {
  const topic = TOPICS[slug];
  return topic ? `${name}: ${topic}` : name;
}
