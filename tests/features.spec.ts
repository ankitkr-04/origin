import { expect, type Page, test } from "@playwright/test";

const step = (page: Page) =>
  page.getByRole("button", { name: "Step", exact: true });

async function stepToResult(page: Page) {
  for (let i = 0; i < 20; i++) {
    if (await page.getByText("Result", { exact: true }).isVisible()) return;
    await step(page).click();
  }
}

test.describe("race lab", () => {
  test.beforeEach(({ page }) => page.goto("/projects/ticketledger"));

  test("sells the seat once with the real rules", async ({ page }) => {
    await stepToResult(page);
    await expect(
      page.getByText("One seat, one booking.").first(),
    ).toBeVisible();
  });

  test("breaks when the row lock is off, by keyboard", async ({ page }) => {
    const lock = page.getByRole("switch", { name: "Row lock" });
    await lock.focus();
    await page.keyboard.press("Space");
    await expect(lock).toHaveAttribute("aria-checked", "false");
    await step(page).focus();
    for (let i = 0; i < 8; i++) await page.keyboard.press("Enter");
    await expect(page.getByText("F7 was sold twice.").first()).toBeVisible();
    await expect(page.getByText("held by 2 bookings")).toBeVisible();
  });

  test("offers steps only with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.getByRole("button", { name: "Play" })).toHaveCount(0);
    await expect(step(page)).toBeVisible();
  });

  test("plays by itself", async ({ page }) => {
    await page.getByRole("button", { name: "Play" }).click();
    await expect(page.getByText("Step 2 of 7")).toBeVisible();
  });
});

test("records written on the StrataDB page reach the log", async ({ page }) => {
  await page.goto("/projects/stratadb");
  const inLog = page.locator("dt:text('Written to the log') + dd");
  await page.getByRole("button", { name: "Write 8 records" }).click();
  await expect
    .poll(async () => Number(await inLog.textContent()), { timeout: 20_000 })
    .toBeGreaterThan(0);
});

test("a number opens its proof and closes with Escape", async ({ page }) => {
  await page.goto("/projects");
  const chip = page.getByRole("button", { name: /^81K GET\/s/ });
  await chip.click();
  const proof = page.getByRole("dialog", { name: "Proof: 81K GET/s" });
  await expect(proof).toContainText("50 clients");
  await expect(proof.getByRole("link")).toHaveAttribute(
    "href",
    /axiom\/blob\/main\/benchmark\.json$/,
  );
  const [chipBox, box] = [await chip.boundingBox(), await proof.boundingBox()];
  expect(Math.abs((box?.y ?? 0) - (chipBox?.y ?? 0))).toBeLessThan(260);
  await page.keyboard.press("Escape");
  await expect(proof).toBeHidden();
});

test("the forge stays in view and shows the project that is read", async ({
  page,
}) => {
  await page.goto("/projects");
  const stage = page.locator(".forge-stage");
  await page
    .getByRole("navigation", { name: "Projects on this page" })
    .getByRole("link", { name: "StrataDB" })
    .click();
  await expect(page).toHaveURL(/#stratadb$/);
  await expect(stage.locator(".forge-caption")).toHaveText("StrataDB");
  await expect
    .poll(async () => (await stage.boundingBox())?.y)
    .toBeCloseTo(56, 0);
});

test("the desktop site on a phone starts with the headline and shows the first project", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1060, height: 1920 });
  await page.goto("/");
  const headline = await page.getByRole("heading", { level: 1 }).boundingBox();
  expect(headline?.y).toBeLessThan(300);
  await expect(
    page.getByRole("heading", { name: "TicketLedger" }),
  ).toBeInViewport();
});

test("on a phone the forge of About starts behind the text and comes to the front", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/about");
  const forge = page.locator(".forge-behind");
  await expect(forge).toBeInViewport({ ratio: 0.9 });
  await expect(forge).not.toHaveAttribute("data-front");
  await page.locator("figcaption").scrollIntoViewIfNeeded();
  await expect(forge).toHaveAttribute("data-front");
  const lessons = await page
    .getByRole("link", { name: /What I got wrong/ })
    .boundingBox();
  const box = await forge.boundingBox();
  expect(box?.y).toBeGreaterThan((lessons?.y ?? 0) + (lessons?.height ?? 0));
});

test("the flat heatmap opens at the newest month", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 800, height: 700 });
  await page.goto("/about");
  const grid = page.getByRole("region", { name: "GitHub heatmap" });
  await grid.scrollIntoViewIfNeeded();
  await expect(grid.locator("[data-date]").last()).toBeInViewport();
  await expect(grid.locator("[data-date]").first()).not.toBeInViewport();
});

test("the status card never covers the headline at 768 px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/");
  const headline = await page.getByRole("heading", { level: 1 }).boundingBox();
  const card = await page.locator("#top aside").boundingBox();
  expect(headline && card).toBeTruthy();
  if (headline && card) {
    expect(card.y).toBeGreaterThanOrEqual(headline.y + headline.height);
  }
});

test.describe("terminal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/resume");
    await page.getByRole("button", { name: "Open terminal" }).click();
  });
  const type = async (page: Page, command: string) => {
    await page.getByRole("textbox", { name: "Command" }).fill(command);
    await page.keyboard.press("Enter");
  };

  test("opens a project", async ({ page }) => {
    await type(page, "open ticketledger");
    await expect(page).toHaveURL(/\/projects\/ticketledger$/);
    await expect(page.getByRole("dialog", { name: "Terminal" })).toBeHidden();
  });

  test("downloads the resume for a role", async ({ page }) => {
    const download = page.waitForEvent("download");
    await type(page, "resume backend");
    expect((await download).suggestedFilename()).toContain("backend-java");
  });

  test("takes several words for a question, but not a shell command", async ({
    page,
  }) => {
    await type(page, "rm -rf");
    await expect(page.getByRole("log")).toContainText("rm: command not found");
    await type(page, "focus areas");
    await expect(page.getByRole("log")).toContainText("sources", {
      timeout: 15_000,
    });
  });

  test("has no fact for a question about something else", async ({ page }) => {
    await type(page, "ask best pizza recipe");
    await expect(page.getByRole("log")).toContainText(
      "no fact about that",
      { timeout: 15_000 }, // the first question also wakes the database
    );
  });
});

test("the page for curl is text, browsers get the site", async ({
  request,
}) => {
  const curl = await request.get("/", {
    headers: { "user-agent": "curl/8.17.0" },
  });
  expect(curl.headers()["content-type"]).toContain("text/plain");
  expect(await curl.text()).toContain("TicketLedger");

  const browser = await request.get("/");
  expect(browser.headers()["content-type"]).toContain("text/html");
  expect(await browser.text()).toContain('"@type":"Person"');
});

test("pages carry the security headers", async ({ request }) => {
  const page = (await request.get("/")).headers();
  expect(page["content-security-policy"]).toContain("default-src 'self'");
  expect(page["x-frame-options"]).toBe("SAMEORIGIN");
  expect(page["x-content-type-options"]).toBe("nosniff");
  expect(page["referrer-policy"]).toBeTruthy();
  expect(page["permissions-policy"]).toBeTruthy();
  expect(page["x-powered-by"]).toBeUndefined();
});

test("role pages stay out of search results", async ({ request }) => {
  expect(await (await request.get("/for/cpp")).text()).toContain(
    '<meta name="robots" content="noindex"/>',
  );
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(
    "/for/",
  );
  expect((await request.get("/for/nothing")).status()).toBe(404);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the text is readable", async ({ page }) => {
    await page.goto("/projects/ticketledger");
    await expect(page.getByText("Two people book the same seat")).toBeVisible();
    await page.getByText("Read this race as text").click();
    await expect(page.getByText("Ravi has to wait").first()).toBeVisible();
    await page.goto("/");
    await expect(page.getByText("Built for the hard cases")).toBeVisible();
  });
});
