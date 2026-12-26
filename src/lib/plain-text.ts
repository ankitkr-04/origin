import type { Identity, Project, SocialLink } from "@/types/content";

const WIDTH = 72;

/** Breaks a text into lines of at most `width` characters. */
export function wrap(text: string, width = WIDTH, indent = ""): string {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (line && indent.length + line.length + 1 + word.length > width) {
      lines.push(indent + line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  return [...lines, indent + line].join("\n");
}

type Content = {
  url: string;
  identity: Identity;
  projects: Project[];
  socialLinks: SocialLink[];
};

/** The answer to `curl -L ankitkr.dev`. */
export function textCard(content: Content): string {
  const { url, identity, socialLinks } = content;
  const flagships = content.projects.filter((p) => p.tier === "flagship");
  const label = (text: string) => text.padEnd(14);

  return `
  ${identity.name.toUpperCase()}
  ${"-".repeat(identity.name.length)}

${wrap(identity.headline, WIDTH, "  ")}

${wrap(identity.positioning, WIDTH, "  ")}

  PROJECTS
${flagships
  .map(
    (project) =>
      `  ${project.name}\n${wrap(project.tagline, WIDTH, "    ")}\n    ${url}/projects/${project.slug}`,
  )
  .join("\n\n")}

  LINKS
  ${label("Site")}${url}
  ${label("Resume")}${url}/api/resume/latest
  ${label("Email")}${identity.email}
${socialLinks.map((link) => `  ${label(link.label)}${link.href}`).join("\n")}

`;
}

/** A map of the site for language models, see https://llmstxt.org */
export function llmsText({ url, identity, projects }: Content): string {
  const list = (tier: Project["tier"]) =>
    projects
      .filter((project) => project.tier === tier)
      .map(
        (project) =>
          `- [${project.name}](${url}/projects/${project.slug}): ${project.tagline} ${project.stack}. Source: ${project.repoUrl}`,
      )
      .join("\n");

  return `# ${identity.name}

> ${identity.positioning}

${identity.aboutNarrative.join("\n\n")}

## Main projects

${list("flagship")}

## Other projects

${list("notable")}

## Pages

- [About](${url}/about): experience, skills and education
- [What I got wrong](${url}/lessons): what was believed, measured and changed
- [Resumes](${url}/resume): full-stack, backend, AI and C++
- [Contact](${url}/contact): ${identity.email}

## Optional

${list("archive")}
`;
}
