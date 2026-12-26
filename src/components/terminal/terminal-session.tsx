"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import {
  type CommandResult,
  completeCommand,
  runCommand,
} from "@/components/terminal/terminal-commands";

type Entry = { id: string; command: string } & CommandResult;

const BOOT_MS = 400;
const READ_MS = 700; // time to read the last line before the page changes

/** The prompt with its history. `onOpenPage` runs after a command like `go about`. */
export function TerminalSession({
  entries,
  setEntries,
  onOpenPage,
}: {
  entries: Entry[];
  setEntries: React.Dispatch<React.SetStateAction<Entry[]>>;
  onOpenPage: (path: string) => void;
}) {
  const [input, setInput] = useState("");
  const [recall, setRecall] = useState(-1);
  const [booting, setBooting] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), BOOT_MS);
    return () => clearTimeout(timer);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: keep the prompt in view when the history grows
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [entries]);

  const submit = async () => {
    const command = input.trim();
    if (!command) return;
    setInput("");
    setRecall(-1);

    if (command.toLowerCase() === "clear") {
      setEntries([]);
      return;
    }

    const id = crypto.randomUUID();
    setEntries((prev) => [...prev, { id, command, output: "running..." }]);

    let result: CommandResult;
    try {
      result = await runCommand(command);
    } catch {
      result = {
        output:
          "Could not reach the server. Check your connection and try again.",
        isError: true,
      };
    }
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { id, command, ...result } : entry,
      ),
    );
    if (result.download) {
      const link = document.createElement("a");
      link.href = result.download;
      link.download = "";
      link.click();
    }
    const path = result.goTo;
    if (path) setTimeout(() => onOpenPage(path), READ_MS);
  };

  const showCommand = (index: number) => {
    setRecall(index);
    setInput(index < 0 ? "" : (entries.at(-1 - index)?.command ?? ""));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      submit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      showCommand(Math.min(recall + 1, entries.length - 1));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      showCommand(Math.max(recall - 1, -1));
    } else if (e.key === "Tab" && !e.shiftKey) {
      // Nothing to complete: Tab moves the focus as everywhere else.
      const completed = completeCommand(input);
      if (completed) {
        e.preventDefault();
        setInput(completed);
      }
    }
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a click anywhere returns to the prompt, as in a real terminal
    // biome-ignore lint/a11y/useKeyWithClickEvents: the prompt itself is reachable by keyboard
    <div
      ref={scrollRef}
      className="min-h-0 flex-1 overflow-y-auto p-4 font-mono text-sm text-polar/90"
      onClick={() => {
        if (!window.getSelection()?.toString()) inputRef.current?.focus();
      }}
    >
      <p className="mb-4 text-mist">
        {booting ? (
          "Initializing thermal shell..."
        ) : (
          <>
            Welcome to Origin Shell v1.0. Type{" "}
            <span className="text-flame">help</span> for commands.
          </>
        )}
      </p>

      <div role="log" aria-label="Terminal output">
        {entries.map((entry) => (
          <div key={entry.id} className="mb-4">
            <p className="flex gap-2">
              <span className="text-flame" aria-hidden>
                $
              </span>
              <span>{entry.command}</span>
            </p>
            <div
              className={`mt-1 break-words whitespace-pre-wrap ${entry.isError ? "text-red-400" : "text-mist"}`}
            >
              {entry.output}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <span className="text-flame" aria-hidden>
          $
        </span>
        {/* 16px on phones: iOS zooms the page into smaller inputs */}
        <input
          ref={inputRef}
          type="text"
          aria-label="Command"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 bg-transparent text-base text-polar caret-ember outline-transparent! sm:text-sm"
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
        />
      </div>
    </div>
  );
}

export type { Entry as TerminalEntry };
