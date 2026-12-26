import { defineConfig, devices } from "@playwright/test";

const PORT = 3100; // 3000 belongs to `pnpm dev`

/** Runs against the production build: `pnpm build && pnpm test:browser`. */
export default defineConfig({
  testDir: "tests",
  outputDir: "node_modules/.cache/playwright",
  workers: 2, // more WebGL pages at once make each other slow
  retries: 0,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices["Desktop Chrome"],
    channel: "chrome",
    // Headless Chrome draws WebGL on the processor by default: 3 frames a second.
    launchOptions: {
      args: ["--use-angle=gl", "--enable-gpu", "--ignore-gpu-blocklist"],
    },
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "phone",
      testMatch: "pages.spec.ts",
      use: { viewport: { width: 360, height: 760 } },
    },
  ],
  webServer: {
    command: `pnpm start -p ${PORT}`,
    port: PORT,
    reuseExistingServer: true,
  },
});
