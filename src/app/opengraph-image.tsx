import { getIdentity } from "@/db/identity";
import { OG_SIZE, renderOgImage } from "@/lib/og-image";
import { siteConfig } from "@/lib/site-config";

export const alt = "Ankit Kumar, full-stack engineer, mostly backend";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const identity = await getIdentity();
  return renderOgImage({
    eyebrow: "Portfolio",
    title: identity.name,
    molten: siteConfig.role,
    text: siteConfig.shareText,
  });
}
