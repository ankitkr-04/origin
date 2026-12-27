import type { Identity } from "@/types/content";

export const MEDIUM_HANDLE = "@ak0182274";

export const leetcodeUrl = (identity: Identity) =>
  `https://leetcode.com/u/${identity.leetcodeHandle}`;

export const codeforcesUrl = (identity: Identity) =>
  `https://codeforces.com/profile/${identity.codeforcesHandle}`;

export const mediumUrl = `https://medium.com/${MEDIUM_HANDLE}`;
