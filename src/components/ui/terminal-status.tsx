import type { SiteStatus } from "@/types/content";

const time = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});

function when(iso: string | null) {
  return iso ? time.format(new Date(iso)) : "unknown";
}

export function TerminalStatus({ status }: { status: SiteStatus }) {
  const rows = [
    ["commit", status.commit ?? "local build"],
    ["built", when(status.builtAt)],
    ["github data", when(status.githubCheckedAt)],
    [
      "database",
      status.databaseMs === null
        ? "not reachable"
        : `${status.databaseMs} ms, one query`,
    ],
  ];

  return (
    <dl className="grid grid-cols-[130px_1fr] gap-x-2">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-flame">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
