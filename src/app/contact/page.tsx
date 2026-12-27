// src/app/contact/page.tsx
import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNav } from "@/components/layout/site-nav";
import { SignalGlobeCanvas } from "@/components/scenes/thermal-canvas";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { getIdentity, getSocialLinks } from "@/db/identity";

export async function generateMetadata(): Promise<Metadata> {
  const identity = await getIdentity();
  return {
    title: "Contact",
    alternates: { canonical: "/contact" },
    description: `Backend, full-stack and AI engineering roles. Based in ${identity.location}, open to remote.`,
  };
}

export default async function ContactPage() {
  const [identity, socialLinks] = await Promise.all([
    getIdentity(),
    getSocialLinks(),
  ]);

  return (
    <>
      <SiteNav githubUrl={identity.githubUrl} />
      <main className="relative flex min-h-svh flex-col pt-14">
        <div
          className="hero-glow fixed inset-0 pointer-events-none"
          aria-hidden
        />
        <div
          className="pointer-events-none fixed inset-x-0 top-0 h-svh md:left-2/5 tall:left-0 tall:h-[66svh]"
          aria-hidden
        >
          <SignalGlobeCanvas />
        </div>
        <div
          className="fixed inset-0 pointer-events-none bg-linear-to-b from-void via-void/20 to-transparent md:hidden"
          aria-hidden
        />
        <div
          className="fixed inset-0 pointer-events-none hidden bg-linear-to-r from-void from-40% via-void/80 via-65% to-transparent md:block lg:via-void/50 lg:via-52% lg:to-68% tall:hidden"
          aria-hidden
        />

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-16 md:px-8 tall:justify-end tall:pb-40">
          <div className="text-scrim max-md:before:mask-r-from-45% max-md:before:mask-r-to-80% md:before:hidden">
            {/* No Reveal: the first text must not wait for scripts */}
            <div className="hero-ignite">
              <p className="font-mono text-xs tracking-[0.25em] text-flame uppercase">
                001 / Contact{" "}
                <span className="text-faint">· θ CHANNEL OPEN</span>
              </p>
              <h1 className="type-cool mt-6 max-w-2xl text-[min(2.25rem,11vw)] leading-[1.08] text-balance md:text-6xl">
                Based in {identity.location}. Building for{" "}
                <span className="type-molten">anywhere</span>.
              </h1>
              <p className="text-halo mt-6 max-w-xl text-mist md:text-lg">
                I'm open to backend, full-stack and AI engineering roles. If
                your team cares about correctness, I'd like to talk.
              </p>
            </div>
            <Reveal delay={300}>
              <div className="mt-10 flex flex-col items-start gap-7">
                <Button variant="ignite" href={`mailto:${identity.email}`}>
                  {identity.email}
                </Button>
                <div className="text-halo font-mono text-xs leading-6 text-faint max-md:text-mist">
                  <p>$ open connection --to ankit</p>
                  <p>
                    → handshake: <span className="text-flame">warm</span>
                  </p>
                  <p>→ channel: open · latency: human</p>
                </div>
                <div className="text-halo flex flex-wrap gap-x-6">
                  {socialLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="melt py-3 font-mono text-xs"
                    >
                      {link.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <div
          className="hero-ignite pointer-events-none absolute top-24 rounded bg-void/85 px-3 py-2 right-6 hidden flex-col items-end gap-1 text-right md:flex lg:right-14"
          style={{ animationDelay: "1.1s" }}
          aria-hidden
        >
          <span className="font-mono text-xs tracking-[0.28em] text-ice uppercase">
            θ / signal
          </span>
          <span className="font-mono text-xs tracking-[0.2em] text-faint uppercase">
            India → anywhere
          </span>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
