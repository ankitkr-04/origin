/** Type-safe environment variables. */

interface Env {
  DATABASE_URL: string;
  GEMINI_API_KEY?: string;
  /** Models for `ask`, in the order they are tried. */
  ASK_MODELS: string[];
  REVALIDATE_SECRET?: string;
  NEXT_PUBLIC_SITE_URL: string;
  GITHUB_PERSONAL_ACCESS_TOKEN?: string;
  ENABLE_WEB_VITALS_ATTRIBUTION: boolean;
}

/** Used when ASK_MODELS is not set. The most reliable ones come first. */
const DEFAULT_ASK_MODELS =
  "gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemma-4-26b-a4b-it";

const getEnv = (): Env => {
  const isServer = typeof window === "undefined";

  const databaseUrl = process.env.DATABASE_URL;
  if (isServer && !databaseUrl) {
    throw new Error(
      "Missing required server environment variable: DATABASE_URL",
    );
  }

  return {
    DATABASE_URL: databaseUrl || "",
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    ASK_MODELS: (process.env.ASK_MODELS || DEFAULT_ASK_MODELS)
      .split(",")
      .map((model) => model.trim())
      .filter(Boolean),
    REVALIDATE_SECRET: process.env.REVALIDATE_SECRET,
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL || "https://ankitkr.dev",
    GITHUB_PERSONAL_ACCESS_TOKEN: process.env.GITHUB_PERSONAL_ACCESS_TOKEN,
    ENABLE_WEB_VITALS_ATTRIBUTION:
      process.env.ENABLE_WEB_VITALS_ATTRIBUTION === "true",
  };
};

export const env = getEnv();
