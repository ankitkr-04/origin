/** What the visitor can switch. All true except `latePayment` is the real app. */
export interface RaceRules {
  rowLock: boolean;
  idempotencyKey: boolean;
  latePayment: boolean;
}

export type Person = "asha" | "ravi";
export type SeatStatus = "AVAILABLE" | "HELD" | "SOLD";
export type BookingStatus =
  "HELD" | "CONFIRMED" | "EXPIRED" | "SYSTEM_CANCELLED";

export interface Booking {
  id: number;
  person: Person;
  status: BookingStatus;
}

/** One HTTP request and the last thing that happened to it. */
export interface RaceRequest {
  person: Person;
  label: "first try" | "retry" | "second try";
  state: "sent" | "reading" | "waiting" | "yes" | "no";
  text: string;
}

export interface RaceState {
  seat: SeatStatus;
  /** Who holds the row lock at this moment. */
  lockedBy: Person | null;
  bookings: Booking[];
  requests: RaceRequest[];
  refunded: boolean;
}

export interface RaceStep {
  who: Person | "both" | "server";
  title: string;
  detail: string;
  /** Shortened, but in the order the real service runs it. */
  sql: string | null;
  /** The world after this step. */
  state: RaceState;
}

export interface RaceVerdict {
  good: boolean;
  title: string;
  detail: string;
}

export interface RaceRun {
  steps: RaceStep[];
  verdict: RaceVerdict;
}
