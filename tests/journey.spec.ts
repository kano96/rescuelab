import { test, expect, type Page } from "@playwright/test";
const storageKey = "rescuelab:ridge";
import { replay, evaluate } from "../src/engine/radio";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
async function start(p: Page) {
  await p.goto("/signal-ridge", { waitUntil: "networkidle" });
  await p.getByRole("link", { name: "Explore scenarios" }).click();
  await button(p, "View briefing").click();
  const before = await p.evaluate(() => performance.now());
  await button(p, "Start simulation").click();
  await expect(button(p, "Scan relay")).toBeEnabled();
  console.log(
    "Start to enabled scan (local ms):",
    Math.round((await p.evaluate(() => performance.now())) - before),
  );
}
const fit = async (p: Page) =>
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBe(true);
for (const width of [360, 768, 1366]) {
  test("guest journey " + width, async ({ page: p }) => {
    const errors: string[] = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.setViewportSize({ width, height: 820 });
    await start(p);
    await fit(p);
    await expect(p.getByText("Not measured")).toBeVisible();
    await button(p, "Blue").click();
    await expect(p.getByRole("status")).toContainText("Rejected");
    await button(p, "Any weather updates?").click();
    await expect(p.locator(".interview p")).toContainText("only have");
    const t = await p.evaluate(() => performance.now());
    await button(p, "Scan relay").click();
    await expect(p.locator(".response")).toContainText("scanned");
    console.log(
      "Click and receipt (local ms):",
      Math.round((await p.evaluate(() => performance.now())) - t),
    );
    await button(p, "Which channel is base on?").click();
    await button(p, "Amber").click();
    await expect(p.getByText("Ready for test ping")).toBeVisible({
      timeout: 10000,
    });
    await button(p, "Send test ping").click();
    await expect(p.getByText("100%", { exact: true })).toBeVisible();
    await fit(p);
    const stored = await p.evaluate(
      (k) => sessionStorage.getItem(k),
      storageKey,
    );
    const replayed = replay(JSON.parse(stored!));
    expect(replayed.reason).toBe("verified");
    expect(evaluate(replayed)?.score).toBe(100);
    await p.locator(".criterion a").first().click();
    await expect(p.locator(".timeline li:target")).toContainText("scanned");
    await button(p, "Retry scenario").click();
    await button(p, "Start again").click();
    await expect(p.getByText("Not measured")).toBeVisible();
    await button(p, "End session").click();
    await button(p, "End and review").click();
    await expect(p.getByText("0%", { exact: true })).toBeVisible();
    await button(p, "Back to home").click();
    await fit(p);
    expect(errors).toEqual([]);
  });
}
test("keyboard, pause, refresh, discard and hidden page", async ({
  page: p,
}) => {
  await p.goto("/signal-ridge", { waitUntil: "networkidle" });
  await button(p, "View briefing").focus();
  await p.keyboard.press("Enter");
  await expect(p.getByRole("dialog")).toBeVisible();
  await p.keyboard.press("Escape");
  await expect(button(p, "View briefing")).toBeFocused();
  await start(p);
  await button(p, "Scan relay").click();
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(button(p, "Resume")).toBeVisible();
  const frozen = await p.locator(".timer").innerText();
  await p.waitForTimeout(1150);
  await expect(p.locator(".timer")).toHaveText(frozen);
  await p.reload();
  await expect(p.getByText(/Session restored/)).toBeVisible();
  await button(p, "Resume").click();
  await p.reload();
  await expect(button(p, "Resume")).toBeVisible();
  await expect(p.locator(".timeline")).toContainText("scanned");
  await button(p, "End session").click();
  await button(p, "Cancel").click();
  await button(p, "Discard attempt").click();
  await p
    .getByRole("dialog")
    .getByText("Discard attempt", { exact: true })
    .click();
  await expect(button(p, "View briefing")).toBeVisible();
});
test("storage unavailable still finishes", async ({ page: p }) => {
  await p.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw Error("blocked");
      },
    });
  });
  await start(p);
  await expect(p.locator(".warning[role=alert]")).toContainText(
    "Storage unavailable",
  );
  await button(p, "End session").click();
  await button(p, "End and review").click();
  await expect(p.getByText("Session ended", { exact: true })).toBeVisible();
});
test("invalid checkpoint and time limit", async ({ page: p }) => {
  await p.clock.install();
  await p.addInitScript((k) => sessionStorage.setItem(k, "bad"), storageKey);
  await start(p);
  await expect(p.locator(".warning[role=alert]")).toContainText("incompatible");
  await p.clock.fastForward(181000);
  await expect(p.getByText("Time expired", { exact: true })).toBeVisible();
});
