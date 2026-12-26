import type {
  Booking,
  BookingStatus,
  Person,
  RaceRequest,
  RaceState,
  RaceStep,
} from "@/lib/race-lab/types";

export const START: RaceState = {
  seat: "AVAILABLE",
  lockedBy: null,
  bookings: [],
  requests: [],
  refunded: false,
};

/** Holds the seat now: more than one of these on a seat is a double sale. */
export function isActive(booking: Booking): boolean {
  return booking.status === "HELD" || booking.status === "CONFIRMED";
}

/** Collects the steps of one race and the state after each of them. */
export class Story {
  readonly steps: RaceStep[] = [];
  state = START;

  step(info: Omit<RaceStep, "state">, change: Partial<RaceState> = {}) {
    this.state = { ...this.state, ...change };
    this.steps.push({ ...info, state: this.state });
  }

  /** The requests with this one added, or replaced by its new state. */
  request(
    person: Person,
    label: RaceRequest["label"],
    state: RaceRequest["state"],
    text: string,
  ): RaceRequest[] {
    const updated = { person, label, state, text };
    const isSame = (r: RaceRequest) => r.person === person && r.label === label;
    return this.state.requests.some(isSame)
      ? this.state.requests.map((r) => (isSame(r) ? updated : r))
      : [...this.state.requests, updated];
  }

  /** The bookings with a new one. */
  book(person: Person, status: BookingStatus = "HELD"): Booking[] {
    const { bookings } = this.state;
    return [...bookings, { id: bookings.length + 1, person, status }];
  }

  /** The bookings with every active one of this person moved on. */
  settle(person: Person, status: BookingStatus): Booking[] {
    return this.state.bookings.map((b) =>
      b.person === person && isActive(b) ? { ...b, status } : b,
    );
  }
}
