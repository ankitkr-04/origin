import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: { BUILD_TIME: new Date().toISOString() }, // shown by the terminal
  reactCompiler: true,
  cacheComponents: true, // required for 'use cache' in src/db
  // Keeps the pre-16.3 link prefetching. Next's next major version turns this on.
  partialPrefetching: false,
  experimental: {
    webVitalsAttribution: ["CLS", "FCP", "INP", "LCP", "TTFB"],
  },
};

export default nextConfig;
