import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Education } from "@/types/content";

export function Credentials({
  education,
  certifications,
}: {
  education: Education;
  certifications: string[];
}) {
  return (
    <section className="border-t border-line/60 bg-abyss/40 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading
          index="004"
          label="Education"
          title="Credentials"
          readout="θ IMMUTABLE RECORD"
        />
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-lg border border-line/70 bg-abyss p-8">
              <p className="font-display text-xl font-semibold">
                {education.degree}
              </p>
              <p className="mt-2 text-sm text-mist">{education.institution}</p>
              <p className="mt-1 font-mono text-xs text-faint">
                {education.period}
              </p>
              <p className="mt-4 font-mono text-sm text-flame">
                CGPA {education.cgpa}
              </p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="h-full rounded-lg border border-line/70 p-8">
              <p className="font-mono text-xs tracking-[0.25em] text-mist uppercase">
                Certifications
              </p>
              <ul className="mt-4 space-y-3">
                {certifications.map((certification) => (
                  <li
                    key={certification}
                    className="flex gap-3 text-sm text-polar/80"
                  >
                    <span className="text-flame" aria-hidden>
                      ✓
                    </span>
                    {certification}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
