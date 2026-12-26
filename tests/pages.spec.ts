import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/projects",
  "/projects/ticketledger",
  "/projects/stratadb",
  "/projects/verdict",
  "/about",
  "/lessons",
  "/resume",
  "/contact",
  "/for/backend",
  "/for/ai",
];

for (const path of PAGES) {
  test(`${path} works and is accessible`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    // Without motion nothing is half faded in when the colours are measured.
    await page.emulateMedia({ reducedMotion: "reduce" });

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow, "scrolls sideways").toBeLessThanOrEqual(0);

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`),
    ).toEqual([]);
    expect(errors).toEqual([]);
  });
}
