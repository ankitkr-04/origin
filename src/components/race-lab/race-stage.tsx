import { RaceSeat } from "@/components/race-lab/race-seat";
import { isActive } from "@/lib/race-lab/story";
import type { Person, RaceRequest, RaceState } from "@/lib/race-lab/types";
import { cn } from "@/lib/utils";

const PEOPLE = {
  asha: { name: "Asha", dot: "bg-ice", order: "order-2 md:order-1" },
  ravi: { name: "Ravi", dot: "bg-plasma", order: "order-3" },
};

const REQUEST_LOOK: Record<RaceRequest["state"], string> = {
  sent: "border-line text-mist",
  reading: "border-ice/50 text-ice",
  waiting: "border-dashed border-mist/60 text-mist",
  yes: "border-flame/60 text-flame",
  no: "border-red-400/60 text-red-400",
};

function Lane({
  person,
  state,
  active,
}: {
  person: Person;
  state: RaceState;
  active: boolean;
}) {
  const { name, dot, order } = PEOPLE[person];
  const requests = state.requests.filter((r) => r.person === person);
  const bookings = state.bookings.filter((b) => b.person === person);

  return (
    <div
      className={cn(
        "min-h-52 rounded-lg border p-3 transition-colors duration-500",
        active ? "border-polar/40 bg-floe/60" : "border-line/60 bg-void/30",
        order,
      )}
    >
      <p className="flex items-center gap-2 text-sm font-semibold text-polar">
        <span className={cn("size-2 rounded-full", dot)} aria-hidden />
        {name}
      </p>

      {requests.length === 0 ? (
        <p className="mt-3 font-mono text-xs text-faint">wants F7</p>
      ) : null}
      <ul className="mt-3 space-y-2">
        {requests.map((request) => (
          <li
            key={request.label}
            className={cn(
              "rounded border px-2 py-1.5 font-mono text-xs transition-colors duration-500",
              REQUEST_LOOK[request.state],
            )}
          >
            <span className="block text-mist">{request.label}</span>
            {request.text}
          </li>
        ))}
      </ul>

      <ul className="mt-2 space-y-1">
        {bookings.map((booking) => (
          <li key={booking.id} className="font-mono text-xs text-mist">
            booking {booking.id}:{" "}
            <span
              className={cn(
                "break-words",
                isActive(booking) ? "text-polar" : "text-faint line-through",
              )}
            >
              {booking.status.replace("_", " ")}
            </span>
          </li>
        ))}
        {person === "ravi" && state.refunded ? (
          <li className="font-mono text-xs text-flame">refunded</li>
        ) : null}
      </ul>
    </div>
  );
}

/** Two people, one row between them. */
export function RaceStage({
  state,
  who,
}: {
  state: RaceState;
  who: Person | "both" | "server" | null;
}) {
  const times = state.bookings.filter(isActive).length;

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_9.5rem_1fr]">
      <div className="order-1 col-span-2 py-2 md:order-2 md:col-span-1 md:self-center">
        <RaceSeat state={state} times={times} />
      </div>
      <Lane
        person="asha"
        state={state}
        active={who === "asha" || who === "both"}
      />
      <Lane
        person="ravi"
        state={state}
        active={who === "ravi" || who === "both"}
      />
    </div>
  );
}
