import Link from "next/link";
import { RaceLab } from "@/components/race-lab/race-lab";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export function RaceSection() {
  return (
    <section
      id="race-lab"
      className="text-scrim-section relative z-10 py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading
          index="002"
          label="Race lab"
          title="Two people tap the same seat"
        />
        <Reveal>
          <p className="-mt-4 mb-10 max-w-2xl text-lg leading-relaxed text-mist">
            This is the moment TicketLedger is built for. Switch its protections
            off and{" "}
            <span className="type-molten inline-block text-[1.35em] leading-none whitespace-nowrap">
              break it yourself
            </span>
            .
          </p>
          <RaceLab wide />
          <p className="mt-5">
            <Link
              href="/projects/ticketledger"
              transitionTypes={["nav"]}
              className="inline-block py-2 font-mono text-sm text-flame underline decoration-ember/40 underline-offset-4 transition-colors hover:decoration-ember"
            >
              How TicketLedger handles it →
            </Link>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
