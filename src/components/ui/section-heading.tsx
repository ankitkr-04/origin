import { Reveal } from "@/components/ui/reveal";

interface SectionHeadingProps {
  /** Numbered doc-style index, e.g. "001" — mirrors the architecture-doc convention. */
  index: string;
  label: string;
  title: string;
  /** Optional θ temperature readout shown at the end of the eyebrow row. */
  readout?: string;
  /** Use "h1" for the heading that names the page. */
  as?: "h1" | "h2";
}

export function SectionHeading({
  index,
  label,
  title,
  readout,
  as: Heading = "h2",
}: SectionHeadingProps) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="font-mono text-xs tracking-[0.25em] text-flame uppercase">
          {index} / {label}
        </span>
        <div className="rule-fade flex-1" />
        {readout ? (
          <span className="font-mono text-xs tracking-[0.2em] text-faint uppercase">
            {readout}
          </span>
        ) : null}
      </div>
      <Heading className="type-frozen mt-5 text-[min(1.5rem,8vw)] max-md:leading-[1.33] text-balance md:text-4xl">
        {title}
      </Heading>
    </Reveal>
  );
}
