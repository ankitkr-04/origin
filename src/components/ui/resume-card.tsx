import { Button } from "@/components/ui/button";
import type { Resume } from "@/types/content";

export function ResumeCard({ resume }: { resume: Resume }) {
  return (
    <article
      className="warm-card group flex h-full flex-col rounded-lg border border-line/70 bg-abyss p-6 md:p-8"
      data-warm=""
    >
      <h2 className="font-display text-2xl font-bold text-polar">
        {resume.label}
      </h2>
      <ul className="mt-4 mb-8 flex flex-wrap gap-2">
        {resume.focusAreas.map((area) => (
          <li
            key={area}
            className="rounded-md border border-line bg-white/5 px-3 py-1.5 font-mono text-xs tracking-wide text-ice"
          >
            {area}
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        <Button
          variant="frost"
          href={resume.fileUrl}
          aria-label={`Download PDF: ${resume.label}`}
        >
          Download PDF
        </Button>
      </div>
    </article>
  );
}
