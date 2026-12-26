import { cn } from "@/lib/utils";

const TOKENS = /(--[^\n]*|'[^']*'|\b[A-Z][A-Z]+\b)/g;

/** SQL with its comments, texts and keywords coloured. */
export function RaceSql({
  code,
  className,
}: {
  code: string;
  className?: string;
}) {
  return (
    <pre
      className={cn(
        "font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-polar/80",
        className,
      )}
    >
      {code.split(TOKENS).map((part, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: the parts of one text never move
          key={i}
          className={cn(
            part.startsWith("--") && "text-mist",
            part.startsWith("'") && "text-ice",
            /^[A-Z][A-Z]+$/.test(part) && "text-flame",
          )}
        >
          {part}
        </span>
      ))}
    </pre>
  );
}
