import { getIdentity, getSocialLinks } from "@/db/identity";
import { getProjects } from "@/db/projects";
import { llmsText } from "@/lib/plain-text";
import { siteConfig } from "@/lib/site-config";

export async function GET() {
  const [identity, projects, socialLinks] = await Promise.all([
    getIdentity(),
    getProjects(),
    getSocialLinks(),
  ]);
  return new Response(
    llmsText({ url: siteConfig.url, identity, projects, socialLinks }),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
