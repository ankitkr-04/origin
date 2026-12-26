import { siteConfig } from "@/lib/site-config";
import type {
  Experience,
  Identity,
  Project,
  SocialLink,
} from "@/types/content";

export function personLd({
  identity,
  socialLinks,
  current,
  skills,
}: {
  identity: Identity;
  socialLinks: SocialLink[];
  /** The newest job, if there is one. */
  current?: Experience;
  skills: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteConfig.url}/#person`,
    name: identity.name,
    url: siteConfig.url,
    description: identity.positioning,
    jobTitle: siteConfig.role,
    sameAs: socialLinks.map((link) => link.href),
    knowsAbout: skills,
    ...(current && /present/i.test(current.period)
      ? { worksFor: { "@type": "Organization", name: current.company } }
      : {}),
  };
}

export function projectLd(project: Project, identity: Identity) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.name,
    headline: project.tagline,
    description: project.summary,
    url: `${siteConfig.url}/projects/${project.slug}`,
    codeRepository: project.repoUrl,
    keywords: project.stack.split(" · "),
    author: {
      "@type": "Person",
      "@id": `${siteConfig.url}/#person`,
      name: identity.name,
      url: siteConfig.url,
    },
  };
}
