import type { HardCase, ProjectNumber } from "@/types/content";

/** One titled part of a case study. */
export function CaseSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-14">
      <h2 className="font-mono text-xs tracking-[0.25em] text-mist uppercase">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-relaxed">
          <span
            className="mt-[9px] size-1 shrink-0 rounded-full bg-ember/70"
            aria-hidden
          />
          <span className="text-polar/80">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** What can go wrong on the left, what happens then on the right. */
export function HardCases({ cases }: { cases: HardCase[] }) {
  return (
    <dl className="border-t border-line/60">
      {cases.map((item) => (
        <div
          key={item.case}
          className="grid gap-x-8 gap-y-1.5 border-b border-line/60 py-4 sm:grid-cols-2"
        >
          <dt className="text-sm leading-relaxed text-polar">{item.case}</dt>
          <dd className="text-sm leading-relaxed text-mist">
            {item.whatHappens}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Every figure with its conditions in full. */
export function NumberTable({ numbers }: { numbers: ProjectNumber[] }) {
  return (
    <dl className="border-t border-line/60">
      {numbers.map((number) => (
        <div
          key={`${number.value} ${number.label}`}
          className="grid gap-x-8 gap-y-2 border-b border-line/60 py-4 sm:grid-cols-[13rem_1fr]"
        >
          <dt>
            <span className="block font-display text-2xl font-bold text-flame">
              {number.value}
            </span>
            <span className="block text-sm text-polar/90">{number.label}</span>
          </dt>
          <dd className="text-sm leading-relaxed text-mist">
            {number.conditions}{" "}
            <a
              href={number.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block py-1 font-mono text-xs text-flame underline decoration-ember/40 underline-offset-4 hover:decoration-ember"
            >
              Proof
              <span className="sr-only">
                {" "}
                for {number.value} {number.label}
              </span>{" "}
              ↗
            </a>
          </dd>
        </div>
      ))}
    </dl>
  );
}
