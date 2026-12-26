import type { Work } from "@/lib/forge/blocks";
import { MAIN_WORKS } from "@/lib/forge/main-works";
import { MORE_WORKS } from "@/lib/forge/more-works";

export { MAIN_WORKS };

const ALL = new Map(
  [...MAIN_WORKS, ...MORE_WORKS].map((work) => [work.slug, work]),
);

/** The works of these projects. A project without one is left out. */
export const worksOf = (slugs: string[]): Work[] =>
  slugs.flatMap((slug) => ALL.get(slug) ?? []);
