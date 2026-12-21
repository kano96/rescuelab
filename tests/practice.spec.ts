import { test, expect, type Page, type Locator } from "@playwright/test";
import { ambulance } from "../src/engine/ambulance";
const storageKey = "rescuelab:ambulance:1.1";
const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: true });
async function tabTo(page: Page, target: Locator, back = false) {
  await target.waitFor({ state: "visible" });
  for (let i = 0; i < 40; i++) {
    if (await target.evaluate((el) => document.activeElement === el)) break;
    await page.keyboard.press(back ? "Shift+Tab" : "Tab");
  }
  await expect(target).toBeFocused();
  await expect
    .poll(() =>
      target.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return el.contains(
          document.elementFromPoint(
            rect.x + rect.width / 2,
            rect.y + rect.height / 2,
          ),
        );
      }),
    )
    .toBe(true);
}
test("Keyboard only from landing through interruption, equipment and review", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  const press = (key: string) => page.keyboard.press(key);
  const activate = async (name: string | RegExp, back = false) => {
    await tabTo(page, button(page, name), back);
    await press("Enter");
  };
  await tabTo(page, page.getByRole("link", { name: "Try a scenario" }));
  await press("Enter");
  await page.waitForURL("**/ambulance");
  await activate("Start simulation");
  await activate("What should I call you?");
  await expect(page.getByRole("status")).toContainText("Mateo");
  await activate("Connect sensor");
  await activate("Test measurement");
  await expect(button(page, "Testing…")).toBeFocused();
  await activate("Simulate signal loss");
  await expect(button(page, "Reconnect")).toBeFocused();
  await expect(page.getByRole("status")).toContainText("lost");
  await press("Enter");
  await activate("Observations", true);
  await activate("Monitor shows no readings");
  await activate("Pause simulation", true);
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.reload();
  await activate("Resume");
  await activate("End");
  await activate("View debrief");
  await activate(/^Equipment \d+$/);
  const list = page.getByRole("list", { name: "Session timeline" });
  await tabTo(page, list.getByRole("button").first());
  await press("End");
  await expect(list.getByRole("button").last()).toBeFocused();
  await press("ArrowUp");
  await expect(page.getByRole("status")).toContainText("lost");
  await tabTo(page, page.getByRole("slider"));
  await press("Home");
  await expect(page.getByRole("slider")).toHaveValue("1");
  await press("ArrowRight");
  await expect(page.getByRole("slider")).toHaveValue("2");
  await expect(page.getByRole("status")).toContainText(
    "Measurement test started",
  );
  await activate("Try again");
  await expect(button(page, "Connect sensor")).toBeEnabled();
});
test("Damaged checkpoint clears safely and immediate exit leaves empty filters disabled", async ({
  page,
}) => {
  await page.addInitScript(
    (key) => sessionStorage.setItem(key, "bad"),
    storageKey,
  );
  await page.goto("/ambulance", { waitUntil: "networkidle" });
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "damaged",
  );
  expect(
    await page.evaluate((key) => sessionStorage.getItem(key), storageKey),
  ).toBeNull();
  for (const name of ["Start simulation", "End", "View debrief"])
    await button(page, name).click();
  for (const group of ["Equipment", "Interview", "Notes"])
    await expect(button(page, group + " 0")).toBeDisabled();
  await expect(page.locator(".reviewDetail")).toContainText("No observations");
});
test("Blocked storage permits an in-memory timeout and retry", async ({
  page,
}) => {
  await page.clock.install();
  await page.addInitScript(() =>
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw Error("blocked");
      },
    }),
  );
  await page.goto("/ambulance", { waitUntil: "networkidle" });
  await button(page, "Start simulation").click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Storage unavailable",
  );
  await page.clock.fastForward(301000);
  await expect(page.getByText(/Practice time elapsed/)).toBeVisible();
  await button(page, "Try again").click();
  await expect(button(page, "Connect sensor")).toBeEnabled();
});
test("Event limit, same-time history and retry after a restored long session", async ({
  page,
}) => {
  let state = ambulance.initial();
  for (let i = 0; i < 500; i++) {
    const result = ambulance.transition(state, {
      action: i === 0 ? "start" : i % 2 ? "connect" : "disconnect",
      key: "test-" + i,
    });
    expect(result.ok).toBe(true);
    state = result.state;
  }
  expect(state.reason).toBe("limit");
  await page.addInitScript(
    ([key, json]) => sessionStorage.setItem(key, json),
    [storageKey, JSON.stringify(ambulance.snapshot(state))],
  );
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/ambulance", { waitUntil: "networkidle" });
  await expect(page.getByText(/Session limit reached/)).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(500);
  await button(page, /^Equipment \d+$/).click();
  const timeline = page.getByRole("list", { name: "Session timeline" });
  await timeline.getByRole("button").first().press("End");
  await expect(page.getByRole("status")).toContainText("#500");
  await expect(timeline.getByRole("button").last()).toBeInViewport();
  await page.keyboard.press("Home");
  await expect(page.getByRole("status")).toContainText("#2");
  await button(page, "Try again").click();
  await expect(button(page, "Connect sensor")).toBeEnabled();
});
for (const width of [320, 768, 1366])
  test("Practice layout " + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/ambulance", { waitUntil: "networkidle" });
    await button(page, "Start simulation").click();
    await button(page, "Would you like me to explain what I’m doing?").click();
    await button(page, "Connect sensor").click();
    const fits = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    for (const theme of ["light", "dark"]) {
      if (theme === "dark") await button(page, "Switch to dark mode").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      expect(
        await page
          .locator(".mbar .mcontrols")
          .evaluate((el) => el.clientHeight),
      ).toBeLessThan(60);
      expect(
        await page
          .locator(".mlog time")
          .evaluateAll((nodes) =>
            nodes.every((el) => el.getBoundingClientRect().height < 30),
          ),
      ).toBe(true);
      await fits();
      await page.screenshot({
        path: info.outputPath(theme + ".png"),
        fullPage: true,
      });
    }
    await page.locator(".sceneCaption div").evaluate((el) => {
      el.textContent = "Long sample question ".repeat(12);
    });
    expect(
      await page
        .locator(".sceneCaption")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().top >=
            el.parentElement!.getBoundingClientRect().top,
        ),
    ).toBe(true);
    await fits();
    await button(page, "End").click();
    await button(page, "View debrief").click();
    await button(page, "Next event").click();
    await fits();
    await page.screenshot({
      path: info.outputPath("review.png"),
      fullPage: true,
    });
  });
