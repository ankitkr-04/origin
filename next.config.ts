import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: { BUILD_TIME: new Date().toISOString() }, // shown by the terminal
  reactCompiler: true,
  cacheComponents: true, // required for 'use cache' in src/db
  // Keeps the pre-16.3 link prefetching. Next's next major version turns this on.
  partialPrefetching: false,
  rewrites: async () => ({
    beforeFiles: [
      {
        // `curl -L ankitkr.dev` gets a text card, browsers get the page.
        source: "/",
        has: [
          {
            type: "header",
            key: "user-agent",
            value: "(?:curl|Wget|HTTPie|xh)/.*",
          },
        ],
        destination: "/card.txt",
      },
    ],
  }),
  redirects: () => [
    {
      // Resumes from before December 2026 are offline.
      source: "/resume/:file(ankit-resume-(?:2025|2026-0).*\\.pdf)",
      destination: "/resume",
      permanent: true,
    },
  ],
  experimental: {
    webVitalsAttribution: ["CLS", "FCP", "INP", "LCP", "TTFB"],
  },
};

export default nextConfig;
