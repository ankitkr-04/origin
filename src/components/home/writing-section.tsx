import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { getArticles } from "@/db/writing";

const date = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export async function WritingSection() {
  const articles = await getArticles();
  if (articles.length === 0) return null;

  return (
    <section
      id="writing"
      className="text-scrim-section relative z-10 py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading
          index="003"
          label="Writing"
          title="Notes from building it"
        />
        <ul className="border-t border-line/60">
          {articles.map((article) => (
            <li key={article.url}>
              <Reveal>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="heat-row group grid gap-x-8 gap-y-1 border-b border-line/60 px-4 py-6 md:grid-cols-[8rem_1fr_auto] md:items-baseline"
                >
                  <time
                    dateTime={article.publishedAt.toISOString()}
                    className="font-mono text-xs text-faint"
                  >
                    {date.format(article.publishedAt)}
                  </time>
                  <span className="text-lg text-balance text-polar transition-colors group-hover:text-ember">
                    {article.title}
                  </span>
                  <span className="font-mono text-xs text-mist">Medium ↗</span>
                </a>
              </Reveal>
            </li>
          ))}
          <li>
            <Reveal>
              <Link
                href="/lessons"
                transitionTypes={["nav"]}
                className="heat-row group grid gap-x-8 gap-y-1 border-b border-line/60 px-4 py-6 md:grid-cols-[8rem_1fr_auto] md:items-baseline"
              >
                <span className="font-mono text-xs text-faint">Lessons</span>
                <span className="text-lg text-balance text-polar transition-colors group-hover:text-ember">
                  What I got wrong, and what I changed
                </span>
                <span className="font-mono text-xs text-mist">
                  On this site →
                </span>
              </Link>
            </Reveal>
          </li>
        </ul>
      </div>
    </section>
  );
}
