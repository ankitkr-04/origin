import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isGrounded } from "@/lib/ask/check";
import type { Fact } from "@/lib/ask/facts";
import { pickFacts } from "@/lib/ask/pick";

const fact = (id: string, label: string, text: string): Fact => ({
  id,
  label,
  text,
  href: `/${id}`,
});
const facts: Fact[] = [
  {
    ...fact("me", "About", "Ankit: Full-stack engineer, mostly backend."),
    intro: true,
  },
  {
    ...fact("all", "Projects", "Projects, what Ankit has built: a list."),
    intro: true,
  },
  fact(
    "tl",
    "TicketLedger",
    "TicketLedger: 54 tests on PostgreSQL. Locks rows.",
  ),
  fact(
    "ax",
    "Axiom",
    "Axiom: 81K GET/s with redis-benchmark, 10,000 requests.",
  ),
];
const names = ["TicketLedger", "Axiom", "StrataDB"];
const ok = (answer: string, used = facts) => isGrounded(answer, used, names);

describe("picking facts", () => {
  it("finds the project that is named", () => {
    assert.equal(pickFacts("What is Axiom?", facts)[0].id, "ax");
  });
  it("understands a common other word", () => {
    assert.equal(pickFacts("does he use postgres", facts)[0].id, "tl");
  });
  it("introduces Ankit when there is no subject", () => {
    assert.equal(pickFacts("who is Ankit?", facts)[0].id, "me");
  });
  it("introduces Ankit to somebody who asks about themselves", () => {
    assert.equal(pickFacts("tell me about myself", facts)[0].id, "me");
  });
  it("lets the small words choose the first fact", () => {
    assert.equal(pickFacts("what has Ankit built", facts)[0].id, "all");
  });
  it("starts with the list when asked about projects", () => {
    assert.equal(pickFacts("tell me about projects", facts)[0].id, "all");
  });
  it("finds nothing for a strange question", () => {
    assert.deepEqual(pickFacts("best pizza recipe", facts), []);
  });
});

describe("checking an answer", () => {
  it("accepts what stands in the facts", () => {
    assert.ok(
      ok("Ankit built TicketLedger, which has 54 tests on PostgreSQL."),
    );
    assert.ok(ok("The benchmark of Axiom sent 10000 requests."));
  });
  it("rejects a number that is not in them", () => {
    assert.ok(!ok("TicketLedger has 55 tests."));
    assert.ok(!ok("Ankit has ten years of experience."));
  });
  it("rejects a project that was not a source", () => {
    assert.ok(!ok("It is like StrataDB."));
    assert.ok(!ok("Axiom is fast.", [facts[1]]));
  });
  it("rejects a name nobody mentioned", () => {
    assert.ok(!ok("Ankit worked at Google."));
    assert.ok(!ok("It runs on Kubernetes."));
  });
  it("rejects links, markup, silence and endless text", () => {
    assert.ok(!ok("See https://example.com for more."));
    assert.ok(!ok("<b>Hello</b>"));
    assert.ok(!ok("  "));
    assert.ok(!ok("backend ".repeat(200)));
  });
});
