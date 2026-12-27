import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNav } from "@/components/layout/site-nav";
import { ResumeCard } from "@/components/ui/resume-card";
import { ResumeHistory } from "@/components/ui/resume-history";
import { SectionHeading } from "@/components/ui/section-heading";
import { getIdentity } from "@/db/identity";
import { getResumes } from "@/db/resume";
import { ResumeNotifier } from "./resume-notifier";

export const metadata = {
  title: "Resume: full-stack, backend, AI and C++",
  alternates: { canonical: "/resume" },
  description:
    "Full-stack, backend, AI and C++ resumes. Pick the one that fits the role.",
};

export default async function ResumePage() {
  const [resumes, identity] = await Promise.all([getResumes(), getIdentity()]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav githubUrl={identity.githubUrl} />
      <main className="flex-1 pt-14 pb-24">
        <Suspense fallback={null}>
          <ResumeNotifier />
        </Suspense>

        <section className="relative py-16 md:py-24 overflow-hidden">
          <div className="mx-auto max-w-4xl px-5 md:px-8">
            <SectionHeading
              as="h1"
              index="001"
              label="Resume"
              title="Pick the one that fits the role"
            />

            <ul className="mt-12 grid gap-5 md:grid-cols-2">
              {resumes.map((resume) => (
                <li key={resume.fileUrl}>
                  <ResumeCard resume={resume} />
                </li>
              ))}
            </ul>
            <ResumeHistory resumes={resumes} />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
