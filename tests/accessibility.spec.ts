import { test, expect } from "@playwright/test";

for (const dark of [false, true]) {
  test(
    "Ambulance keyboard, reflow and contrast " + (dark ? "dark" : "light"),
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 680 });
      await page.goto("/ambulance", { waitUntil: "networkidle" });
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const press = (key: string) => page.keyboard.press(key);
      const fit = async () =>
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      await fit();
      await button("Start simulation").press("Enter");
      await expect(
        page.getByRole("heading", { name: "Patient orientation" }),
      ).toBeFocused();
      await press("Shift+Tab");
      await expect(button("End")).toBeFocused();
      await press("Shift+Tab");
      await press("Shift+Tab");
      await expect(button("Switch to dark mode")).toBeFocused();
      if (dark) await press("Enter");
      await fit();
      await press("Tab");
      await expect(button("Pause simulation")).toBeFocused();
      await press("Enter");
      await expect(button("Close")).toBeFocused();
      await press("Escape");
      await expect(button("Pause simulation")).toBeFocused();
      await press("Tab");
      await press("Tab");
      await expect(button("Expand scene")).toBeFocused();
      await press("Enter");
      await press("Escape");
      await expect(button("Expand scene")).toBeFocused();
      await press("Tab");
      await expect(button("Interview")).toBeFocused();
      await press("Tab");
      await expect(button("Observations")).toBeFocused();
      for (let i = 0; i < 4; i++) await press("Tab");
      const heart = button("Inspect Heart rate");
      await expect(heart).toBeFocused();
      await expect(heart).toHaveAccessibleDescription(
        "Disconnected · Not measured bpm",
      );
      await press("Enter");
      await expect(heart).toBeFocused();
      await expect(heart).toBeDisabled();
      await press("Tab");
      await expect(button("Inspect SpO₂")).toBeFocused();
      // Sample opaque text against its rendered panel. Exclude illustration overlays.
      const ratios = await page
        .locator(
          ".mmonitor button,.mmonitor small,.mtabs button,.mlog time,.mtitle span,.mdisclaimer,.mcontrols button",
        )
        .evaluateAll((nodes) => {
          function luminance(rgb: string) {
            const [r, g, b] = rgb
              .match(/\d+/g)!
              .map(Number)
              .slice(0, 3)
              .map((v) => v / 255)
              .map((v) =>
                v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
              );
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          }
          return nodes.map((node) => {
            let panel = node;
            while (
              panel.parentElement &&
              getComputedStyle(panel).backgroundColor === "rgba(0, 0, 0, 0)"
            )
              panel = panel.parentElement;
            const fg = luminance(getComputedStyle(node).color);
            const bg = luminance(getComputedStyle(panel).backgroundColor);
            return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
          });
        });
      expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.locator("body").evaluate((el) => {
        el.style.zoom = "200%";
      });
      await fit();
      await button("End").press("Enter");
      await press("Tab");
      await expect(button("View debrief")).toBeFocused();
      await press("Enter");
      await expect(
        page.getByRole("heading", { name: "Session debrief" }),
      ).toBeFocused();
      await fit();
    },
  );
}
