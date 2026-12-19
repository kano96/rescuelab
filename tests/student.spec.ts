import { test, expect, type Page } from "@playwright/test";
const replacement = "http://127.0.0.1:3197";
const url = "/ambulance?case=m3b-synthetic&version=1.0.0";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function withdraw(page: Page) {
  await page.route("**/practice-catalog.json", async (route) => {
    const response = await route.fetch({
      url: replacement + "/practice-catalog.json",
    });
    expect(await response.json()).toEqual([]);
    await route.fulfill({ response });
  });
}
if (!process.env.CATALOG_TEST_DIR) {
  test("Ordinary build excludes the student sandbox", async ({ page }) => {
    expect((await page.goto("/student"))?.status()).toBe(404);
    expect(
      await (await page.request.get("/practice-catalog.json")).json(),
    ).toEqual([]);
  });
} else {
  test("Catalog failure blocks a new student practice but leaves guest mode available", async ({
    page,
  }) => {
    await page.goto("/student");
    await button(page, "Continue as Sam").click();
    await expect(button(page, "Start practice")).toBeVisible();
    await page.route("**/practice-catalog.json", (route) => route.abort());
    await button(page, "Start practice").click();
    await expect(
      page.getByRole("heading", { name: "Practice unavailable" }),
    ).toBeVisible();
    await button(page, "Dashboard").click();
    await expect(page.getByText(/Practice version unavailable/)).toBeVisible();
    await expect(button(page, "Start practice")).toHaveCount(0);
    await page.getByRole("link", { name: "Continue as guest" }).click();
    await expect(button(page, "Start simulation")).toBeVisible();
  });
  test("Replacement build denies old links, cached starts, recovery and retries", async ({
    page,
  }) => {
    await page.goto(replacement + url);
    await expect(
      page.getByRole("heading", { name: "Practice unavailable" }),
    ).toBeVisible();
    for (const action of ["Start simulation", "Resume", "Try again"]) {
      await page.goto(url);
      await expect(button(page, "Start simulation")).toBeVisible();
      if (action !== "Start simulation") {
        await button(page, "Start simulation").click();
        if (action === "Resume") {
          await button(page, "Pause simulation").click();
          await page.reload();
        } else {
          await button(page, "End").click();
          await button(page, "View debrief").click();
        }
      }
      await expect(button(page, action)).toBeVisible();
      await withdraw(page);
      await button(page, action).click();
      await expect(
        page.getByRole("heading", { name: "Practice unavailable" }),
      ).toBeVisible();
      await page.reload();
      await expect(
        page.getByRole("heading", { name: "Practice unavailable" }),
      ).toBeVisible();
      await page.unroute("**/practice-catalog.json");
      await page.evaluate(() => sessionStorage.clear());
    }
  });
  test("Student journey isolates profiles, clears on reload and leaves guest recovery intact", async ({
    page,
  }) => {
    await page.goto("/ambulance");
    await button(page, "Start simulation").click();
    await button(page, "Pause simulation").click();
    await page.goto("/student");
    await button(page, "Continue as Alex").click();
    await expect(page.getByText(/No completed practices/)).toBeVisible();
    await button(page, "Start practice").click();
    await button(page, "Start simulation").click();
    await button(page, "What should I call you?").click();
    await button(page, "End").click();
    await button(page, "View debrief").click();
    await button(page, "Try again").click();
    await button(page, "End").click();
    await button(page, "View debrief").click();
    await button(page, "Dashboard").click();
    const rows = page.getByRole("listitem");
    await expect(rows).toHaveCount(2);
    await expect(rows.first()).toContainText("Unscored");
    await expect(rows.first()).not.toContainText("Mateo");
    await button(page, "Switch to Sam").click();
    await expect(page.getByText(/No completed practices/)).toBeVisible();
    await expect(rows).toHaveCount(0);
    await button(page, "Switch to Alex").click();
    await expect(rows).toHaveCount(2);
    await button(page, "Sign out").click();
    await expect(rows).toHaveCount(0);
    await page.reload();
    await button(page, "Continue as Alex").click();
    await expect(page.getByText(/No completed practices/)).toBeVisible();
    await page.getByRole("link", { name: "Continue as guest" }).click();
    await expect(button(page, "Resume")).toBeVisible();
    await page.goBack();
    await expect(button(page, "Continue as Alex")).toBeVisible();
  });
  test("Keyboard, themes, load failure, guest fallback and expiry", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.clock.install();
    await page.goto("/student", { waitUntil: "networkidle" });
    const fits = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    await fits();
    await button(page, "Dark mode").press("Enter");
    await button(page, "Continue as Alex").press("Enter");
    await expect(page.getByRole("status")).toContainText("Loading");
    await button(page, "Switch to Sam").press("Enter");
    await expect(page.getByText(/No completed practices/)).toBeVisible();
    await fits();
    await button(page, "Simulate load error").press("Enter");
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Continue as guest" }),
    ).toHaveAttribute("href", "/ambulance");
    await button(page, "Try again").press("Enter");
    await expect(button(page, "Start practice")).toBeVisible();
    await page.clock.fastForward(901000);
    await expect(page.getByText(/Session expired/)).toBeVisible();
    await expect(button(page, "Start practice")).toHaveCount(0);
    await button(page, "Continue as Alex").click();
    await button(page, "Simulate load error").click();
    await expect(page.getByRole("alert")).toBeVisible();
    await page.getByRole("link", { name: "Continue as guest" }).click();
    await expect(button(page, "Start simulation")).toBeVisible();
  });
}
