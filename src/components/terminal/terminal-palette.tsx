"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/icons";
import {
  type TerminalEntry,
  TerminalSession,
} from "@/components/terminal/terminal-session";

const CLOSE_MS = 240; // matches .modal-closing

/**
 * The terminal and its round button. A native modal `<dialog>` keeps the page
 * behind it out of reach and gives the focus back when it closes.
 */
export function TerminalPalette() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const router = useRouter();
  const pathname = usePathname();

  const closeNow = () => {
    clearTimeout(closeTimer.current);
    dialogRef.current?.close();
    setIsOpen(false);
    setIsClosing(false);
  };

  const close = () => {
    setIsClosing(true);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(closeNow, CLOSE_MS);
  };

  const open = () => {
    clearTimeout(closeTimer.current);
    setIsClosing(false);
    setIsOpen(true);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && dialog && !dialog.open) {
      dialog.showModal(); // focuses the first button, so the prompt comes after
      dialog.querySelector("input")?.focus();
    }
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
  }, [isOpen]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: closes without animation when the page changes
  useEffect(() => {
    closeNow();
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); // Chrome and Edge focus the address bar
        if (isOpen) close();
        else open();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="group fixed right-6 z-40 flex size-12 items-center justify-center rounded-full border border-line bg-abyss/80 text-mist shadow-lg backdrop-blur transition-all hover:scale-105 hover:border-ice/40 hover:text-polar"
        aria-label="Open terminal"
        style={{ bottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
      >
        <span
          className="font-mono text-lg font-bold transition-colors group-hover:text-ember"
          aria-hidden
        >
          _
        </span>
        <span className="absolute top-0 right-0 flex size-3" aria-hidden>
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-ember opacity-75 [animation-iteration-count:4]" />
          <span className="relative inline-flex size-3 rounded-full bg-ember/80" />
        </span>
      </button>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes a dialog by itself */}
      <dialog
        ref={dialogRef}
        aria-label="Terminal"
        className={`fixed inset-0 m-0 h-full max-h-none w-full max-w-none items-center justify-center bg-void/40 backdrop:bg-transparent open:flex ${
          isOpen ? "modal-backdrop" : ""
        } ${isClosing ? "modal-closing" : ""}`}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => setIsOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {isOpen ? (
          <div className="matrix-card modal-panel flex h-[min(600px,90dvh)] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-line/70 bg-abyss/90 text-polar shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-line/50 bg-void/50 pl-4">
              <span className="font-mono text-xs text-faint">
                ~/origin/terminal
              </span>
              <button
                type="button"
                onClick={close}
                aria-label="Close terminal"
                className="flex size-11 items-center justify-center text-mist transition-colors hover:text-ember focus-visible:-outline-offset-4"
              >
                <CloseIcon width="16" height="16" />
              </button>
            </div>

            <TerminalSession
              entries={entries}
              setEntries={setEntries}
              onOpenPage={(path) => {
                if (path === pathname) close();
                else router.push(path);
              }}
            />

            <p className="hidden shrink-0 border-t border-line/50 bg-void/50 px-4 py-2 text-center font-mono text-xs text-faint sm:block">
              ↑↓ history · Tab complete · Esc close · Ctrl K open
            </p>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
