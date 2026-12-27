import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNav } from "@/components/layout/site-nav";
import { ProjectList } from "@/components/projects/project-list";
import { getIdentity } from "@/db/identity";
import { getProjects } from "@/db/projects";

export const metadata: Metadata = {
  title: "Projects: Java, Python, C++ and Next.js",
  alternates: { canonical: "/projects" },
  description:
    "Booking and payments, AI ranking, a Redis-compatible server, a storage engine, and more.",
};

export default async function ProjectsPage() {
  const [projects, identity] = await Promise.all([
    getProjects(),
    getIdentity(),
  ]);

  return (
    <>
      <SiteNav githubUrl={identity.githubUrl} />
      <ProjectList projects={projects} />
      <SiteFooter />
    </>
  );
}
