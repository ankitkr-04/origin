"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronIcon, DownloadIcon, ListIcon } from "@/components/icons";

/** "Resume" in the desktop header: the main PDF or the page with all of them. */
export function ResumeMenu({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: closes the menu on Escape and when focus leaves it
    <div
      className="relative hidden outline-none md:block"
      tabIndex={-1}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          close();
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 rounded-full border px-4 py-1.5 font-mono text-xs tracking-wider transition-colors ${
          open || active
            ? "border-ember text-ember"
            : "border-line text-polar hover:border-ember hover:text-ember"
        }`}
      >
        Resume
        <ChevronIcon
          width="12"
          height="12"
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <div className="absolute top-full right-0 z-50 mt-2 flex w-56 flex-col gap-1 rounded-lg border border-line/60 bg-void/95 p-2 shadow-xl backdrop-blur-md">
          <a
            href="/api/resume/latest"
            download
            onClick={close}
            className="flex items-center gap-2 rounded px-3 py-2 font-mono text-xs tracking-wider text-polar transition-colors hover:bg-white/5"
          >
            <DownloadIcon width="14" height="14" />
            Full-stack PDF
          </a>
          <Link
            href="/resume"
            onClick={close}
            className="flex items-center gap-2 rounded px-3 py-2 font-mono text-xs tracking-wider text-mist transition-colors hover:bg-white/5 hover:text-polar"
          >
            <ListIcon width="14" height="14" />
            All resumes
          </Link>
        </div>
      ) : null}
    </div>
  );
}
