import { notFound } from "next/navigation";
import { getProject, getProjects } from "@/db/projects";
import { OG_SIZE, renderOgImage } from "@/lib/og-image";

export const alt = "Project case study by Ankit Kumar";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  return renderOgImage({
    eyebrow: `Project / ${project.year}`,
    title: project.name,
    text: project.tagline,
  });
}
