import type { Resume } from "@/types/content";

const month = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** Older versions of each resume, grouped by the role they were written for. */
export function ResumeHistory({ resumes }: { resumes: Resume[] }) {
  const roles = resumes.filter((resume) => resume.earlier.length > 0);
  if (roles.length === 0) return null;

  return (
    <section aria-labelledby="earlier" className="mt-20">
      <h2 id="earlier" className="type-cool text-2xl md:text-3xl">
        Earlier versions
      </h2>
      <p className="mt-3 max-w-xl text-mist">
        Kept as they were. Some numbers in them were corrected later, so the
        resumes above are the ones that count.
      </p>
      <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {roles.map((role) => (
          <div key={role.label} className="border-t border-line/60 pt-5">
            <h3 className="font-semibold text-polar">{role.label}</h3>
            <ul className="mt-2">
              {role.earlier.map((version) => (
                <li key={version.fileUrl}>
                  <a
                    href={version.fileUrl}
                    className="group flex min-h-11 items-center gap-4 text-sm text-mist transition-colors hover:text-ember"
                  >
                    <span className="w-20 shrink-0 font-mono text-xs text-faint">
                      {month.format(version.date)}
                    </span>
                    {version.focus}
                    <span className="sr-only">, resume for {role.label}</span>
                    <span className="ml-auto font-mono text-xs">PDF ↓</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
