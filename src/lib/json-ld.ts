import { codeforcesUrl, leetcodeUrl, mediumUrl } from "@/lib/profiles";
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
  const job = current && /present/i.test(current.period) ? current : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteConfig.url}/#person`,
    name: identity.name,
    alternateName: ["Ankit Kr", identity.githubHandle],
    url: siteConfig.url,
    description: identity.positioning,
    jobTitle: job?.role ?? siteConfig.role,
    sameAs: [
      ...socialLinks.map((link) => link.href),
      leetcodeUrl(identity),
      codeforcesUrl(identity),
      mediumUrl,
    ],
    knowsAbout: skills,
    ...(job
      ? { worksFor: { "@type": "Organization", name: job.company } }
      : {}),
  };
}

/** The name search engines show above a result. */
export function siteLd(identity: Identity) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: identity.name,
    alternateName: new URL(siteConfig.url).hostname,
    url: siteConfig.url,
  };
}

/** Says that a page is about this person. */
export function profileLd(person: ReturnType<typeof personLd>) {
  const { "@context": context, ...mainEntity } = person;
  return { "@context": context, "@type": "ProfilePage", mainEntity };
}

export function breadcrumbLd(project: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Projects",
        item: `${siteConfig.url}/projects`,
      },
      { "@type": "ListItem", position: 2, name: project.name },
    ],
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
