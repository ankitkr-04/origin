import type { NextConfig } from "next";

/**
 * Browsers load everything from this domain, so nothing else is allowed.
 * Inline scripts stay allowed: Next.js needs them, and the strict way (a nonce
 * for each request) would end the prerendering of all pages.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  env: { BUILD_TIME: new Date().toISOString() }, // shown by the terminal
  reactCompiler: true,
  cacheComponents: true, // required for 'use cache' in src/db
  // Keeps the pre-16.3 link prefetching. Next's next major version turns this on.
  partialPrefetching: false,
  poweredByHeader: false,
  headers: async () => [
    { source: "/:path*", headers: SECURITY_HEADERS },
    // Not in development, whose tools need more, and not for PDFs, because
    // browsers show them with a viewer of their own.
    ...(process.env.NODE_ENV === "production"
      ? [
          {
            source: "/((?!.*\\.pdf$).*)",
            headers: [
              {
                key: "Content-Security-Policy",
                value: CONTENT_SECURITY_POLICY,
              },
            ],
          },
        ]
      : []),
  ],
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
