import type { Metadata } from "next";
import { MissingPath } from "@/components/layout/missing-path";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-5 text-center bg-void">
      <p className="font-mono text-xs tracking-[0.25em] text-ice uppercase">
        404 · <em className="not-italic text-aurora">COLD MISS</em>
      </p>
      <h1 className="font-display font-[190] text-7xl md:text-8xl lg:text-9xl tracking-[0.12em] leading-none my-6 bg-gradient-to-b from-polar to-ice bg-clip-text text-transparent select-none">
        404
      </h1>
      <p className="font-mono text-xs break-all leading-[1.9] text-faint tracking-wider mb-8 uppercase max-w-lg">
        GET <MissingPath /> → MISS
        <br />
        object not found in any tier
      </p>
      <Button variant="frost" href="/">
        Return to the hot path
      </Button>
    </main>
  );
}
