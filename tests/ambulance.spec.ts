import { test, expect } from "@playwright/test";

for (const width of [360, 1366])
  test(
    "Interactive review and practice shortcuts " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 850 });
      const button = (name: string | RegExp) =>
        page.getByRole("button", { name, exact: true });
      await page.goto("/ambulance", { waitUntil: "networkidle" });
      await page.reload({ waitUntil: "networkidle" });
      const now = () => page.evaluate(() => performance.now());
      const start = await now();
      await button("Start simulation").click();
      await expect(button("What should I call you?")).toBeEnabled();
      console.log(
        width,
        "local warm start ms",
        Math.round((await now()) - start),
      );
      if (
        width > 800 &&
        (await page.evaluate(() => document.fullscreenEnabled))
      ) {
        await button("Full screen").click();
        await button("Exit full screen").click();
      }
      // Measure from the actual click, excluding locator waits and scrolling.
      await page.evaluate(() => {
        document.addEventListener(
          "click",
          () => {
            performance.mark("interview-start");
            const observer = new MutationObserver(() => {
              if (
                !document
                  .querySelector(".sceneCaption")
                  ?.textContent?.includes("Mateo")
              )
                return;
              performance.measure("interview-feedback", "interview-start");
              observer.disconnect();
            });
            observer.observe(document.body, {
              subtree: true,
              childList: true,
              characterData: true,
            });
          },
          { once: true, capture: true },
        );
      });
      await button("What should I call you?").click();
      await expect(page.locator(".sceneCaption")).toContainText("Mateo");
      console.log(
        width,
        "click to updated caption ms",
        await page.evaluate(() =>
          Math.round(
            performance.getEntriesByName("interview-feedback")[0].duration,
          ),
        ),
      );
      if (width === 360) {
        await button("Jump to Monitor").click();
        await expect(page.locator("#equipment")).toBeFocused();
      }
      await button("Connect sensor").click();
      await button("Disconnect").click();
      await button("Observations").click();
      await button("Monitor shows no readings").click();
      await button("End").click();
      await button("View debrief").click();
      const detail = page.locator(".reviewDetail");
      await button(/^Equipment \d+$/).click();
      await expect(page.getByRole("listitem")).toHaveCount(2);
      await expect(detail.getByText("Connected", { exact: true })).toHaveCount(
        1,
      );
      await expect(detail).toContainText("No observations recorded yet");
      await page.getByRole("slider").press("ArrowRight");
      await expect(
        detail.getByText("Disconnected", { exact: true }),
      ).toHaveCount(5);
      await button("Previous event").click();
      await expect(detail.getByText("Connected", { exact: true })).toHaveCount(
        1,
      );
      await button("Next event").click();
      await expect(button("Next event")).toBeDisabled();
      await button(/^Notes \d+$/).click();
      await expect(detail).toContainText("Monitor shows no readings");
      await button(/^All \d+$/).click();
      await page.getByRole("listitem").nth(1).getByRole("button").click();
      await expect(detail).toContainText("Mateo");
      await expect(detail).toContainText("No observations recorded yet");
      const overflow = await page.evaluate(() =>
        Array.from(document.querySelectorAll("main *"))
          .filter((el) => el.getBoundingClientRect().right > innerWidth)
          .map((el) => [
            el.tagName,
            el.className,
            el.getBoundingClientRect().right,
          ]),
      );
      expect(overflow).toEqual([]);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await button("Try again").click();
      await expect(page.locator(".sceneCaption")).not.toContainText("Mateo");
      await expect(button("Connect sensor")).toBeEnabled();
    },
  );

test("Production keeps local interview drafts unavailable", async ({
  page,
  request,
}) => {
  const response = await request.post("/api/local-interview", {
    headers: {
      origin: "http://127.0.0.1:3189",
      "x-local-interview": "1",
      "sec-fetch-site": "same-origin",
      host: "127.0.0.1:3189",
    },
  });
  expect(response.status()).toBe(404);
  const workshop = await request.post("/api/local-interview", {
    headers: {
      origin: "http://127.0.0.1:3189",
      host: "127.0.0.1:3189",
      "x-local-interview": "1",
      "x-review-mode": "workshop",
      "sec-fetch-site": "same-origin",
    },
  });
  expect(workshop.status()).toBe(404);
  await page.goto("/ambulance?draft=2", { waitUntil: "networkidle" });
  await expect(
    page.locator(".workshop, .scenarioSwitch, .draftBanner"),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Start simulation" }),
  ).toBeVisible();
  await page.goto("/ambulance?draft=1", { waitUntil: "networkidle" });
  await expect(page.locator(".scenarioSwitch, .draftBanner")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Start simulation" }),
  ).toBeVisible();
});

for (const width of [360, 1366])
  test("Equipment demo " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    const motion = width === 360 ? "reduce" : "no-preference";
    await page.emulateMedia({ reducedMotion: motion });
    await page.clock.install();
    await page.goto("/ambulance", { waitUntil: "networkidle" });
    const button = (name: string | RegExp) =>
      page.getByRole("button", { name, exact: true });
    await button("Start simulation").click();
    if (width === 360) await button("Switch to dark mode").click();
    await button(/^SpO₂ /).click();
    await expect(button("Test measurement")).toBeDisabled();
    await button("Connect sensor").click();
    await button("Test measurement").click();
    await expect(page.locator(".testScope g")).toHaveCSS(
      "animation-name",
      motion === "reduce" ? "none" : "equipmentSweep",
    );
    await expect(button(/^Heart rate /)).toBeDisabled();
    await button("Simulate signal loss").click();
    await expect(page.locator(".testScope svg")).toHaveCount(0);
    await button("Reconnect").click();
    await button("Test measurement").click();
    await button("Pause simulation").click();
    await page.clock.fastForward(6000);
    await page.reload();
    await button("Resume").click();
    await expect(page.getByRole("progressbar")).toBeVisible();
    await page.clock.fastForward(5000);
    await expect(button("Repeat test")).toBeEnabled();
    await expect(
      page.locator(".mmonitor").getByText(/Not measured/),
    ).toHaveCount(5);
    await button("Disconnect").click();
    await button("End").click();
    await button("View debrief").click();
    await expect(page.getByText(/SpO₂ • Demo • Test complete/)).toHaveCount(1);
    await button("Try again").click();
    await expect(button("Test measurement")).toBeDisabled();
    await expect(page.getByText(/Disconnected · Not measured/)).toHaveCount(5);
  });
for (const width of [360, 768, 1366])
  test("ambulance orientation " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/", { waitUntil: "networkidle" });
    const fit = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
    const button = (name: string | RegExp) =>
      page.getByRole("button", { name, exact: true });
    await fit();
    await page.getByRole("link", { name: "Try a scenario" }).press("Enter");
    await expect(page).toHaveURL(/\/ambulance$/);
    await fit();
    await button("Start simulation").press("Enter");
    await expect(
      page.locator(".mmonitor").getByText(/Not measured/),
    ).toHaveCount(5);
    const lab = page.locator(".labmed");
    await expect(lab).toHaveCSS("background-color", "rgb(245, 249, 249)");
    await button("Switch to dark mode").press("Enter");
    await expect(lab).toHaveCSS("background-color", "rgb(8, 22, 34)");
    await fit();
    await button("Expand scene").click();
    await page.keyboard.press("Escape");
    await button("Observations").click();
    await expect(button("Monitor shows no readings")).toBeDisabled();
    await button("Interview").click();
    await button("Would you like me to explain what I’m doing?").click();
    await button("Switch to light mode").click();
    await expect(lab).toHaveCSS("background-color", "rgb(245, 249, 249)");
    await expect(
      page.getByText("“Yes, please. One step at a time.”", { exact: true }),
    ).toBeVisible();
    for (const name of [
      "Heart rate",
      "SpO₂",
      "Respiratory rate",
      "Blood pressure",
      "Temperature",
    ])
      await button(new RegExp("^" + name + " ")).click();
    await button("Observations").click();
    await button("Monitor shows no readings").click();
    await button("Patient prefers step-by-step explanations").click();
    await button("Pause simulation").click();
    await page.reload();
    await button("Resume").click();
    await expect(button(/^Temperature /)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await button("End").click();
    await button("View debrief").click();
    await expect(
      page.getByRole("heading", { name: "Session debrief" }),
    ).toBeVisible();
    const items = page.getByRole("listitem");
    await expect(items.first()).toContainText("Session started.");
    await expect(items.nth(1)).toContainText("explain");
    await expect(items.nth(2)).toContainText("Heart rate");
    await expect(items.nth(7)).toContainText("Recorded");
    await fit();
    await button("Try again").click();
    await expect(button(/^Heart rate /)).toBeEnabled();
    await button("Pause simulation").click();
    await button("Discard session").click();
    await button("Discard and exit").click();
    await expect(button("Start simulation")).toBeVisible();
  });
