import { HexagonIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { getIdentity } from "@/db/identity";
import { getAchievementStats } from "@/db/profile";
import { getSystemMetrics } from "@/lib/metrics";

const HERO_CONFIG = {
  sectionLabel: "001 / ORIGIN",
  job: "Systems Engineer at TCS",
  primaryAction: "View the work",
};

export async function HeroSection() {
  const identity = await getIdentity();
  const achievementStats = await getAchievementStats();
  const { githubData, totalSolved } = await getSystemMetrics();

  return (
    <section
      id="top"
      className="relative flex min-h-svh flex-col overflow-hidden md:portrait:min-h-216"
    >
      {/* Ambient glow, behind everything */}
      <div className="hero-glow absolute inset-0" aria-hidden />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 flex-1 items-end gap-10 px-5 pt-24 pb-12 lg:grid-cols-[1.1fr_minmax(0,0.9fr)] md:px-8 md:pb-16">
        <div className="text-scrim flex flex-col justify-center max-md:before:mask-r-from-45% max-md:before:mask-r-to-80%">
          <p
            className="hero-ignite flex flex-wrap items-center gap-2.5 font-mono text-xs tracking-[0.24em] uppercase"
            style={{ animationDelay: "0s" }}
          >
            <HexagonIcon className="size-4 shrink-0 text-ice/70 md:size-6" />
            <span className="text-flame">{HERO_CONFIG.sectionLabel}</span>
            <span className="hidden text-faint sm:inline">·</span>
            <span className="text-mist normal-case tracking-normal">
              {identity.name} · {HERO_CONFIG.job} · {identity.location}
            </span>
          </p>

          <h1
            className="hero-ignite type-cool mt-6 max-w-3xl text-[min(2.25rem,11vw)] leading-[1.04] text-balance sm:text-6xl md:text-7xl"
            style={{ animationDelay: "0.05s" }}
          >
            {identity.headlineParts[0]}
            <span className="type-molten">{identity.headlineParts[1]}</span>
            {identity.headlineParts[2]}
          </h1>

          <p
            className="hero-ignite text-halo mt-6 max-w-xl text-base leading-relaxed text-mist max-md:text-polar/85 md:text-lg"
            style={{ animationDelay: "0.12s" }}
          >
            {identity.positioning}
          </p>

          <div
            data-sun-anchor
            className="hero-ignite text-halo mt-10 flex flex-wrap items-center gap-4"
            style={{ animationDelay: "0.2s" }}
          >
            <Button variant="ignite" href="#work">
              {HERO_CONFIG.primaryAction}
            </Button>
            <Button variant="frost" href={identity.githubUrl}>
              github/{identity.githubHandle} ↗
              <span className="sr-only"> (opens in a new tab)</span>
            </Button>
          </div>
        </div>

        <aside
          data-log-anchor
          className="hero-ignite warm-card relative w-full max-w-md self-center rounded-4xl lg:max-w-96 lg:justify-self-end"
          style={{ animationDelay: "0.3s" }}
        >
          <div className="relative overflow-hidden rounded-4xl border border-line/70 bg-abyss/85 p-5 shadow-[0_28px_120px_-42px_rgba(0,0,0,0.9)] backdrop-blur-xl md:p-6">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,61,0.12),transparent_40%)]"
              aria-hidden
            />

            <div className="relative flex flex-wrap items-center justify-between gap-x-4 border-b border-line/60 pb-5">
              <div className="flex items-center gap-3">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full [animation-iteration-count:4] bg-flame opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-flame"></span>
                </span>
                <p className="font-mono text-xs tracking-[0.3em] text-polar uppercase">
                  Sys.Status
                </p>
              </div>
              <p className="font-mono text-xs tracking-[0.2em] text-ice uppercase">
                Active
              </p>
            </div>

            {githubData ? (
              <a
                href={identity.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-warm
                className="relative mt-5 flex cursor-pointer items-center flex-wrap justify-between gap-x-4 rounded-xl border border-line/40 bg-abyss/40 px-4 py-2.5 transition-colors hover:border-line/70 hover:bg-abyss/60"
              >
                <span className="font-mono text-xs tracking-[0.06em] text-mist uppercase transition-colors group-hover:text-polar">
                  Github Contributions (12mo)
                </span>
                <span className="font-mono text-xs text-polar transition-colors">
                  {githubData.totalContributions.toLocaleString("en")}
                </span>
              </a>
            ) : null}

            <div className="relative mt-3 flex items-center flex-wrap justify-between gap-x-4 rounded-xl border border-line/40 bg-abyss/40 px-4 py-2.5 transition-colors">
              <span className="font-mono text-xs tracking-[0.06em] text-mist uppercase transition-colors">
                LeetCode + Codeforces solved
              </span>
              <span className="font-mono text-xs text-flame transition-colors">
                {totalSolved}
              </span>
            </div>

            <dl className="relative mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-3">
              {achievementStats.map((item) => (
                <div
                  key={item.label}
                  className="bento-card-charge group relative flex flex-col overflow-hidden rounded-2xl border border-line/70 bg-floe/40 px-4 py-3 transition-colors hover:bg-floe/60"
                >
                  <div
                    className="bento-bg-charge absolute inset-0 opacity-0 transition-opacity"
                    aria-hidden
                  />
                  <dt className="order-2 bento-label-charge mt-1 font-mono text-xs tracking-[0.08em] text-mist uppercase transition-colors">
                    {item.label}
                  </dt>
                  <dd className="order-1 bento-val-charge font-display text-xl text-polar transition-colors">
                    {item.value}
                  </dd>
                  {item.detail ? (
                    <dd className="order-3 mt-1 text-xs leading-relaxed text-faint">
                      {item.detail}
                    </dd>
                  ) : null}
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>

      <div className="cold-open-veil" aria-hidden />
    </section>
  );
}
