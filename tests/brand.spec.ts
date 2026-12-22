import { expect, test } from "@playwright/test";

for (const width of [360, 1366]) {
  test(
    "home link from both simulation headers at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 820 });
      const home = page.getByRole("link", { name: "RescueLab home" });
      for (const url of ["/signal-ridge", "/ambulance"]) {
        await page.goto(url, { waitUntil: "networkidle" });
        await expect(home).toHaveAttribute("href", "/");
        if (url === "/ambulance") {
          await page.getByRole("button", { name: "Start simulation" }).click();
          await expect(
            page.getByRole("button", { name: "End", exact: true }),
          ).toBeVisible();
        }
        if (width === 360) await home.click();
        else await home.press("Enter");
        await expect(page).toHaveURL("/");
        await expect(home.locator("svg")).toBeVisible();
      }
    },
  );
}
