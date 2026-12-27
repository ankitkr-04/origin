import type { Metadata } from "next";
import { AchievementsSection } from "@/components/home/achievements-section";
import { ContactSection } from "@/components/home/contact-section";
import { FeaturedWorkSection } from "@/components/home/featured-work-section";
import { HeroSection } from "@/components/home/hero-section";
import { WritingSection } from "@/components/home/writing-section";
import { JsonLd } from "@/components/layout/json-ld";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNav } from "@/components/layout/site-nav";
import { CommitLogCanvas } from "@/components/scenes/thermal-canvas";
import { getIdentity, getSocialLinks } from "@/db/identity";
import { getExperiences, getSkills } from "@/db/profile";
import { personLd, siteLd } from "@/lib/json-ld";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [identity, socialLinks, experiences, skills] = await Promise.all([
    getIdentity(),
    getSocialLinks(),
    getExperiences(),
    getSkills(),
  ]);

  return (
    <>
      <JsonLd data={siteLd(identity)} />
      <JsonLd
        data={personLd({
          identity,
          socialLinks,
          current: experiences[0],
          skills: skills.map((skill) => skill.name),
        })}
      />
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-svh"
        aria-hidden
      >
        <CommitLogCanvas />
      </div>
      <SiteNav githubUrl={identity.githubUrl} />
      <main>
        <HeroSection />
        <FeaturedWorkSection />
        <WritingSection />
        <AchievementsSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
