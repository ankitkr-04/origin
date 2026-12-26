import Link from "next/link";
import type { AskAnswer } from "@/types/content";

export function TerminalAnswer({ answer }: { answer: AskAnswer }) {
  return (
    <>
      <p className="text-polar/90">{answer.text}</p>
      <p className="mt-2 text-xs">
        <span className="text-flame">sources</span>{" "}
        {answer.sources.map((source) => (
          <Link
            key={source.href}
            href={source.href}
            transitionTypes={["nav"]}
            className="mr-3 inline-block py-1 underline decoration-ember/40 underline-offset-4 hover:text-ember"
          >
            {source.label}
          </Link>
        ))}
      </p>
      <p className="mt-1 text-xs text-faint">{answer.note}</p>
    </>
  );
}
