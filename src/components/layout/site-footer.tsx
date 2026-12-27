import Link from "next/link";
import { CurrentYear } from "@/components/ui/current-year";
import { getIdentity, getSocialLinks } from "@/db/identity";

export async function SiteFooter() {
  // Cache component: lets the © year render at build/revalidate time,
  // which cacheComponents forbids in plain server components.
  "use cache";

  const identity = await getIdentity();
  const socialLinks = await getSocialLinks();

  return (
    <footer className="relative z-10 border-t border-line/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 md:flex-row md:items-center md:justify-between md:px-8">
        <p className="font-mono text-xs text-faint">
          © <CurrentYear fallback={2026} /> {identity.name} ·{" "}
          {identity.location}
        </p>
        <div className="flex flex-wrap gap-x-4 pr-16 md:gap-x-6 min-[1300px]:pr-0">
          {/* The menus build their link to this page on a click, which search engines do not do */}
          <Link
            href="/resume"
            className="py-3 font-mono text-xs text-mist transition-colors hover:text-ember"
          >
            Resume
          </Link>
          {socialLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 font-mono text-xs text-mist transition-colors hover:text-ember"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
