import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { FocusManager } from "@/components/layout/focus-manager";
import { Grain } from "@/components/layout/grain";
import { HeatLens } from "@/components/layout/heat-lens";
import { Interactions } from "@/components/layout/interactions";
import { PageTransition } from "@/components/layout/page-transition";
import { ReaderBar } from "@/components/layout/reader-bar";
import { getIdentity, getSocialLinks } from "@/db/identity";
import { env } from "@/lib/env";
import { fontVariables } from "@/lib/fonts";
import { siteConfig } from "@/lib/site-config";

export async function generateMetadata(): Promise<Metadata> {
  const [identity, socialLinks] = await Promise.all([
    getIdentity(),
    getSocialLinks(),
  ]);

  const twitterLink =
    socialLinks.find(
      (l) =>
        l.label.toLowerCase().includes("twitter") ||
        l.label.toLowerCase().includes("x"),
    )?.href || "";
  const twitterHandle = twitterLink.split("/").pop() || "";

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${identity.name} — ${identity.headline}`,
      template: `%s — ${identity.name}`,
    },
    description: identity.positioning,
    keywords: siteConfig.keywords as unknown as string[],
    authors: [{ name: identity.name, url: identity.githubUrl }],
    openGraph: {
      title: {
        default: `${identity.name} — ${identity.headline}`,
        template: `%s — ${identity.name}`,
      },
      description: identity.positioning,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      creator: twitterHandle ? `@${twitterHandle}` : undefined,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#04070d",
};

import { TerminalPalette } from "@/components/terminal/terminal-palette";
import { WebVitalsReporter } from "@/components/web-vitals";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={fontVariables}
      data-scroll-behavior="smooth"
      suppressHydrationWarning // the script below adds a class before React runs
    >
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: constant string, must run before the first paint
          dangerouslySetInnerHTML={{
            __html: 'document.documentElement.classList.add("js")',
          }}
        />
      </head>
      <body className="bg-void text-polar antialiased">
        {/* usePathname (for the nav flash) is request data under
            cacheComponents — it must resolve inside a Suspense boundary */}
        <Suspense fallback={null}>
          <FocusManager />
          <ReaderBar />
        </Suspense>
        <HeatLens />
        <Interactions />
        <PageTransition>{children}</PageTransition>
        <Suspense fallback={null}>
          <TerminalPalette />
        </Suspense>
        <Grain />
        <SpeedInsights />
        {env.ENABLE_WEB_VITALS_ATTRIBUTION ? <WebVitalsReporter /> : null}
      </body>
    </html>
  );
}
