"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DownloadIcon, GithubIcon, ListIcon } from "@/components/icons";
import { ResumeMenu } from "@/components/layout/resume-menu";
import { BrandLogo } from "@/components/ui/brand-logo";

const navLinks = [
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function SiteNav({ githubUrl }: { githubUrl: string }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => setMenuOpen(false);

  // Close the menu on navigation.
  useEffect(() => {
    if (pathname) setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: closes the phone menu on Escape and when focus moves on
    <header
      className="fixed inset-x-0 top-0 z-50 border-b border-line/60 bg-void/70 backdrop-blur-md"
      onBlur={(e) => {
        const next = e.relatedTarget;
        if (next && !e.currentTarget.contains(next)) closeMenu();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && menuOpen) {
          closeMenu();
          menuButtonRef.current?.focus();
        }
      }}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 md:px-8"
      >
        <Link
          href="/"
          transitionTypes={["nav"]}
          className="flex min-h-11 min-w-11 items-center gap-2.5"
          aria-label="Ankit Kr, home"
        >
          <BrandLogo />
          <span className="type-frozen text-[13px] tracking-[0.16em] leading-none hidden sm:inline translate-y-px">
            ANKIT KR
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              transitionTypes={["nav"]}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`font-mono text-xs tracking-[0.2em] uppercase transition-colors hover:text-polar ${
                isActive(link.href) ? "text-flame" : "text-mist"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <ResumeMenu active={isActive("/resume")} />

          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            className="hidden items-center gap-2 rounded-full border border-line px-4 py-1.5 font-mono text-xs tracking-wider text-polar transition-colors hover:border-ember hover:text-ember md:flex"
          >
            GitHub
            <GithubIcon width="14" height="14" className="text-polar" />
          </a>

          {/* Mobile Icon Buttons */}
          <a
            href="/api/resume/latest"
            download
            aria-label="Download resume"
            className="flex size-11 items-center justify-center rounded-full border border-line text-polar transition-colors hover:border-ember hover:text-ember md:hidden"
          >
            <span className="sr-only">Download resume</span>
            <DownloadIcon width="16" height="16" />
          </a>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            className="flex size-11 items-center justify-center rounded-full border border-line text-polar transition-colors hover:border-ember hover:text-ember md:hidden"
          >
            <span className="sr-only">GitHub profile</span>
            <GithubIcon width="18" height="18" className="text-polar" />
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex size-11 flex-col items-center justify-center gap-1.5 rounded-full border border-line md:hidden"
          >
            <span
              className={`h-px w-4 bg-polar transition-transform ${menuOpen ? "translate-y-[3.5px] rotate-45" : ""}`}
            />
            <span
              className={`h-px w-4 bg-polar transition-transform ${menuOpen ? "translate-y-[-3px] -rotate-45" : ""}`}
            />
          </button>
        </div>
      </nav>

      {menuOpen ? (
        <div
          id="mobile-menu"
          className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-t border-line/60 bg-void/80 md:hidden"
        >
          <div className="flex flex-col gap-1 px-5 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                transitionTypes={["nav"]}
                onClick={closeMenu}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`rounded px-2 py-3 font-mono text-sm tracking-[0.2em] uppercase ${
                  isActive(link.href) ? "text-flame" : "text-mist"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/resume"
              transitionTypes={["nav"]}
              onClick={closeMenu}
              aria-current={isActive("/resume") ? "page" : undefined}
              className={`flex items-center gap-2 rounded px-2 py-3 font-mono text-sm tracking-[0.2em] uppercase ${
                isActive("/resume") ? "text-flame" : "text-mist"
              }`}
            >
              <ListIcon width="16" height="16" className="opacity-70" />
              Resume
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
