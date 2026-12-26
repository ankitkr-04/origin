import { getIdentity, getSocialLinks } from "@/db/identity";
import { getProjects } from "@/db/projects";
import { textCard } from "@/lib/plain-text";
import { siteConfig } from "@/lib/site-config";

/** `curl` on the home page lands here, see `rewrites` in next.config.ts. */
export async function GET() {
  const [identity, projects, socialLinks] = await Promise.all([
    getIdentity(),
    getProjects(),
    getSocialLinks(),
  ]);
  return new Response(
    textCard({ url: siteConfig.url, identity, projects, socialLinks }),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
