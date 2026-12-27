import { askAboutWork } from "@/app/actions/ask";
import { getSiteStatus } from "@/app/actions/status";
import {
  execCatAbout,
  execGrep,
  execLsProjects,
  execWhoami,
  findProjectPage,
  findResume,
} from "@/app/actions/terminal";
import { TerminalAnswer } from "@/components/terminal/terminal-answer";
import { TerminalStatus } from "@/components/terminal/terminal-status";

export type CommandResult = {
  output: React.ReactNode;
  isError?: boolean;
  /** Page to open after the output was shown. */
  goTo?: string;
  /** File to download. */
  download?: string;
};

const PAGES = ["projects", "about", "lessons", "resume", "contact"];
const RESUMES = ["backend", "full-stack", "ai", "cpp"];

const COMMANDS = [
  ["whoami", "Identity & status"],
  ["cat about.txt", "View bio"],
  ["ls projects/", "List flagship projects"],
  ["open <project>", "Open a case study"],
  [
    "ask <question>",
    "Ask about Ankit, or just type the question (worded by a Google AI model)",
  ],
  ["resume <role>", `Download a resume (${RESUMES.join(", ")})`],
  ["lessons", "What I got wrong"],
  ["grep <term>", "Search projects and skills"],
  ["go <page>", `Open a page (${PAGES.join(", ")})`],
  ["status", "Deploy, data and database, live"],
  ["clear", "Clear terminal"],
];

const COMPLETIONS = [
  "ls projects/",
  "whoami",
  "clear",
  "status",
  "cat about.txt",
  "help",
  "lessons",
  "open ticketledger",
  ...RESUMES.map((role) => `resume ${role}`),
  ...PAGES.map((page) => `go ${page}`),
];

/** The first command that starts with the text, or has a word that does. */
export function completeCommand(input: string): string | undefined {
  const text = input.trimStart().toLowerCase();
  if (!text) return undefined;
  const match = COMPLETIONS.find(
    (command) =>
      command.startsWith(text) ||
      command.split(" ").some((word) => word.startsWith(text)),
  );
  return match === input ? undefined : match;
}

function Help() {
  return (
    <dl className="grid grid-cols-[130px_1fr] gap-2">
      {COMMANDS.map(([command, description]) => (
        <div key={command} className="contents">
          <dt className="text-flame">{command}</dt>
          <dd>{description}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Search results with the term marked. */
function Matches({ text, term }: { text: string; term: string }) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(${escaped})`, "gi");
  return text.split(pattern).map((chunk, i) =>
    chunk.toLowerCase() === term.toLowerCase() ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes
      <mark key={i} className="bg-transparent font-bold text-ember">
        {chunk}
      </mark>
    ) : (
      chunk
    ),
  );
}

function openPage(target = ""): CommandResult {
  const page = target.toLowerCase().replace(/^\//, "");
  if (PAGES.includes(page)) {
    return { output: `Opening /${page}...`, goTo: `/${page}` };
  }
  if (page === "home" || target === "/") {
    return { output: "Opening /...", goTo: "/" };
  }
  return {
    output: `go: unknown page '${target}'. Try: ${PAGES.join(", ")}`,
    isError: true,
  };
}

function unknownCommand(base: string, target = ""): CommandResult {
  const page = target.toLowerCase().replace(/^\//, "");
  return {
    output: PAGES.includes(page)
      ? `bash: ${base}: command not found. Did you mean: go ${page}?`
      : `bash: ${base}: command not found. Type help for the list, or ask a question.`,
    isError: true,
  };
}

/**
 * Several plain words are a question, also without `ask` in front. `rm -rf`,
 * `cd src/` and `cd about` are not.
 */
function isQuestion(text: string, target = ""): boolean {
  if (text.endsWith("?")) return true;
  return (
    target !== "" &&
    !PAGES.includes(target.toLowerCase().replace(/^\//, "")) &&
    !/\s-|\//.test(text)
  );
}

/** Runs one command. Throws when the server cannot be reached. */
export async function runCommand(command: string): Promise<CommandResult> {
  const [name, ...args] = command.split(/\s+/);
  const base = name.toLowerCase();
  const rest = args.join(" ");

  switch (base) {
    case "help":
      return { output: <Help /> };
    case "whoami":
      return { output: await execWhoami() };
    case "go":
      return openPage(args[0]);
    case "lessons":
      return openPage("lessons");
    case "open": {
      const found = await findProjectPage(rest);
      return found.path
        ? { output: `Opening ${found.path}...`, goTo: found.path }
        : {
            output: `open: no project '${rest}'. Try: ${found.slugs.join(", ")}`,
            isError: true,
          };
    }
    case "resume": {
      if (!rest) return openPage("resume");
      const file = await findResume(rest);
      return file
        ? { output: `Downloading: ${file.label}`, download: file.fileUrl }
        : {
            output: `resume: no '${rest}'. Try: ${RESUMES.join(", ")}`,
            isError: true,
          };
    }
    case "ask":
      return { output: <TerminalAnswer answer={await askAboutWork(rest)} /> };
    case "status":
    case "temp":
      return { output: <TerminalStatus status={await getSiteStatus()} /> };
    case "ls":
      if (!rest || /^projects\/?$/i.test(rest)) {
        return { output: await execLsProjects() };
      }
      return { output: `ls: ${rest}: no such directory`, isError: true };
    case "cat":
      if (/^about(\.txt)?$/i.test(rest)) {
        return { output: await execCatAbout() };
      }
      return { output: `cat: ${rest || "?"}: no such file`, isError: true };
    case "grep": {
      const text = await execGrep(rest);
      return {
        output: text ? (
          <Matches text={text} term={rest} />
        ) : (
          `No matches for '${rest}'`
        ),
      };
    }
    case "sudo":
      if (rest.toLowerCase() === "hire ankit") {
        return {
          output:
            "bash: permission denied: are you root?\n... just kidding, opening channel",
          goTo: "/contact",
        };
      }
      return unknownCommand(base);
    default:
      return isQuestion(command, args[0])
        ? { output: <TerminalAnswer answer={await askAboutWork(command)} /> }
        : unknownCommand(base, args[0]);
  }
}
