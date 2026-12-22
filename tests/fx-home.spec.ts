import { expect, test, type Page } from "@playwright/test";

// Home (/) interactions: one test per chapter, plus keyboard and reduced motion for chapter 4.
async function open(page: Page) {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
}
const chapter = (page: Page, id: string) => page.locator(`#${id}`);
const view = async (page: Page, id: string) => {
  await chapter(page, id).scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
};

test("1 hero: the world switcher changes the hero copy", async ({ page }) => {
  await open(page);
  const h1 = page.locator("#hero h1");
  await expect(h1).toContainText("Build, Grow, Protect, Transfer Wealth With Clarity.");
  await page.getByRole("button", { name: "Families" }).first().click();
  await expect(h1).toContainText("Next Generation Of Wealthy Families");
  await page.getByRole("button", { name: "Business" }).first().click();
  await expect(h1).toHaveText("Business Consulting");
});

test("2 values: tapping a value swaps the sentence", async ({ page }) => {
  await open(page);
  await view(page, "values");
  await page.getByRole("tab", { name: "Ethical" }).click();
  await expect(page.locator("#hm-value-panel")).toHaveText("You're guided, not sold to.");
  await page.getByRole("tab", { name: "Ethical" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Future-focused" })).toHaveAttribute("aria-selected", "true");
});

test("3 audience: choosing a card opens 'A good place to start'", async ({ page }) => {
  await open(page);
  await view(page, "audience");
  await expect(page.getByText("Recommended for you")).toHaveCount(0);
  await page.locator("#audience button[aria-pressed]").nth(0).click();
  await expect(page.locator("#audience")).toContainText("A good place to start");
  await expect(page.locator("#audience h3")).toHaveText("FACAP");
  await page.locator("#audience button[aria-pressed]").nth(2).click();
  await expect(page.locator("#audience h3")).toHaveText("Consultation");
});

test("4 framework: tabs, rows, arrows, Next, CTA", async ({ page }) => {
  await open(page);
  await view(page, "framework");
  const tabs = page.locator("#framework [role=tab]");
  await expect(tabs).toHaveCount(3);
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#framework [role=tabpanel] h3")).toHaveText("Protect");
  const row = page.getByRole("button", { name: /Life & Health Insurance/ }).last();
  await row.click();
  await expect(page.getByText("Protect the people who matter most.").last()).toBeVisible();
  await page.getByRole("button", { name: "Next: Advisory" }).click();
  await expect(page.locator("#framework [role=tabpanel] h3")).toHaveText("Advisory");
  await page.getByRole("button", { name: "Next pillar" }).click();
  await expect(page.locator("#framework [role=tabpanel] h3")).toHaveText("Invest");
  await page.getByRole("link", { name: /Explore Investing/ }).click();
  await expect(page.locator("#invest")).toBeInViewport({ ratio: 0.2 });
});

test("4 framework: keyboard roving tabindex", async ({ page }) => {
  await open(page);
  await view(page, "framework");
  const tabs = page.locator("#framework [role=tab]");
  await tabs.nth(0).focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("tabindex", "0");
  await expect(tabs.nth(0)).toHaveAttribute("tabindex", "-1");
  await page.keyboard.press("ArrowLeft");
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
});

test("4 framework: auto-advances, pauses on hover, a click hands over control", async ({ page }) => {
  test.setTimeout(60_000);
  await open(page);
  await view(page, "framework");
  const title = page.locator("#framework [role=tabpanel] h3");
  await expect(title).toHaveText("Invest");
  await page.waitForTimeout(6800);
  await expect(title).toHaveText("Protect");
  // hover pauses: the bar's animation is paused and the pillar stays put
  await page.locator("#framework [role=tabpanel]").hover();
  await expect(page.locator("#framework .hm-bar")).toHaveAttribute("data-paused", "true");
  await page.waitForTimeout(6500);
  await expect(title).toHaveText("Protect");
  // a click hands control over for good
  await page.locator("#framework [role=tab]").nth(2).click();
  await page.mouse.move(5, 5);
  await expect(page.locator("#framework [data-pillars]")).toHaveAttribute("data-auto", "off");
  await page.waitForTimeout(6800);
  await expect(title).toHaveText("Advisory");
});

test("4 framework: reduced motion has no auto-advance and no bars", async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await view(page, "framework");
  await expect(page.locator("#framework [data-pillars]")).toHaveAttribute("data-auto", "off");
  await expect(page.locator("#framework .hm-bar")).toHaveCount(0);
  const title = page.locator("#framework [role=tabpanel] h3");
  await page.waitForTimeout(7000);
  await expect(title).toHaveText("Invest");
  await page.getByRole("button", { name: "Next pillar" }).click();
  await expect(title).toHaveText("Protect");
});

test("5 invest: investing moves demo money and fills the donut", async ({ page }) => {
  await open(page);
  await view(page, "invest");
  await page.locator("#invest").getByRole("button", { name: /Alternative Investments/ }).first().click();
  await page.locator("#invest input[type=range]").fill("200000");
  await page.getByRole("button", { name: /Invest ₦200,000 in Alternative Investments/ }).click();
  await expect(page.locator("#invest")).toContainText("Demo cash available: ₦800,000");
  await expect(page.locator("#invest svg[role=img]")).toContainText("₦200,000");
});

test("6 protect: switches turn on covers; the card turns over", async ({ page }) => {
  await open(page);
  await view(page, "protect");
  const sw = page.locator("#protect [role=switch]");
  await expect(sw).toHaveCount(4);
  await sw.nth(0).click();
  await expect(sw.nth(0)).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("#protect")).toContainText("1 of 4 covers on");
  await page.getByRole("button", { name: "Turn the card over" }).click();
  await expect(page.getByText("Your cover (demo)")).toBeVisible();
  await page.getByRole("button", { name: "Gold design" }).click();
  await expect(page.getByRole("button", { name: "Gold design" })).toHaveAttribute("aria-pressed", "true");
});

test("7 advisory: approve a demo proposal, then take the call", async ({ page }) => {
  test.setTimeout(30_000);
  await open(page);
  await view(page, "advisory");
  await page.getByRole("button", { name: "Play voice note, 0:14" }).click();
  await expect(page.getByRole("button", { name: "Pause voice note" })).toBeVisible();
  await page.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByRole("dialog", { name: "Confirm proposal" })).toBeVisible();
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(page.getByText("✓ Approved")).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Incoming call" })).toBeVisible({ timeout: 5000 });
  await page.getByRole("button", { name: "Answer" }).click();
  await expect(page.getByText("Connected · demo call")).toBeVisible();
  await expect(page.getByRole("link", { name: "Book a Consultation" }).last()).toBeVisible();
});

test("8 calm: clearing the noise brings the principles into focus", async ({ page }) => {
  await open(page);
  await view(page, "calm");
  await page.getByRole("button", { name: "Clear the loud advice: Hot tip!" }).click();
  await expect(page.locator("#calm")).toContainText("(1/4)");
  await page.getByRole("button", { name: "Clear the noise" }).click();
  await expect(page.locator("#calm")).toContainText("Calm restored. Strategy wins.");
  await page.getByRole("button", { name: "Bring the noise back" }).click();
  await expect(page.locator("#calm")).toContainText("(0/4)");
});

test("9 philosophy: tapping a belief moves the story; play steps through", async ({ page }) => {
  test.setTimeout(30_000);
  await open(page);
  await view(page, "philosophy");
  const beliefs = page.locator("#philosophy [aria-pressed]");
  await beliefs.nth(2).click();
  await expect(beliefs.nth(2)).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Replay the story" }).click();
  await expect(beliefs.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(beliefs.nth(1)).toHaveAttribute("aria-pressed", "true", { timeout: 4000 });
});

test("10 vision: setting money aside grows a generation", async ({ page }) => {
  await open(page);
  await view(page, "vision");
  await page.getByRole("button", { name: "Set aside ₦200,000 for the next generation" }).click();
  await expect(page.locator("#vision svg[role=img]")).toContainText("Your children ✓");
  await page.getByRole("button", { name: "Set aside ₦200,000 for the next generation" }).click();
  await expect(page.locator("#vision svg[role=img]")).toContainText("Their children ✓");
});

test("11 support: the chooser highlights the matching programme", async ({ page }) => {
  await open(page);
  await view(page, "support");
  await page.getByRole("button", { name: /Choose FACAP for full personal financial structure/ }).click();
  await expect(page.locator("#programme-facap")).toHaveAttribute("data-selected", "true");
  await expect(page.locator("#programme-consultation")).not.toHaveAttribute("data-selected", "true");
});

test("12 approach: principle cards open on tap", async ({ page }) => {
  await open(page);
  await view(page, "approach");
  const card = page.locator("#approach button[aria-expanded]").first();
  await card.click();
  await expect(card).toHaveAttribute("aria-expanded", "true");
  await expect(card).toContainText("We simplify complexity before recommending action.");
});

test("13 leadership: Read more reveals the rest of the bio", async ({ page }) => {
  await open(page);
  await view(page, "leadership");
  await page.getByRole("button", { name: "Read more" }).click();
  await expect(page.locator("#leadership")).toContainText("calm, structured approach");
  await expect(page.getByRole("link", { name: /Follow Dr. Seyi Abiodun/ })).toBeVisible();
});

test("14 finale: summary follows the wallet; refill fires confetti; QR and stores show", async ({ page }) => {
  await open(page);
  await view(page, "invest");
  await page.getByRole("button", { name: /Invest ₦100,000/ }).click();
  await view(page, "finale");
  await expect(page.locator("#finale")).toContainText("₦900,000");
  await expect(page.locator("#finale img[alt*='QR']")).toBeVisible();
  await expect(page.getByRole("link", { name: /Google Play/ }).last()).toBeVisible();
  await page.getByRole("button", { name: /App Store/ }).last().click({ force: true });
  await expect(page.getByText("The App Store app is coming soon.")).toBeVisible();
  await page.getByRole("button", { name: "Refill the demo wallet" }).click();
  await expect(page.locator("#finale")).toContainText("₦1,000,000");
  await expect(page.locator("#finale .demo-confetti").first()).toBeAttached();
});
