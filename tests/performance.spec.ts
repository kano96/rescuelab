import { test, expect } from "@playwright/test";
for (const profile of ["desktop", "mobile-emulation"])
  test(
    "Warm ambulance performance " + profile,
    async ({ page, browser }, info) => {
      test.setTimeout(60000);
      const mobile = profile === "mobile-emulation";
      await page.setViewportSize(
        mobile ? { width: 390, height: 844 } : { width: 1366, height: 900 },
      );
      const cdp = await page.context().newCDPSession(page);
      if (mobile) {
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        await cdp.send("Network.enable");
        await cdp.send("Network.emulateNetworkConditions", {
          offline: false,
          latency: 100,
          downloadThroughput: 500000,
          uploadThroughput: 125000,
        });
      }
      const samples = [];
      await page.goto("/ambulance", { waitUntil: "networkidle" });
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const frame = () =>
        page.evaluate(
          () =>
            new Promise<number>((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve(performance.now())),
              ),
            ),
        );
      for (let i = 0; i < 5; i++) {
        await page.reload({ waitUntil: "load" });
        await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
        await button("Start simulation").click();
        await expect(button("What should I call you?")).toBeEnabled();
        await page
          .locator("#scene img")
          .evaluate((img) => (img as HTMLImageElement).decode());
        const entry = Math.round(await frame());
        await page.evaluate(() =>
          document.addEventListener(
            "click",
            () => performance.mark("question-input"),
            { capture: true, once: true },
          ),
        );
        await button("What should I call you?").click();
        await expect(page.locator(".sceneCaption")).toContainText("Mateo");
        const feedback = Math.round(
          (await frame()) -
            (await page.evaluate(
              () => performance.getEntriesByName("question-input")[0].startTime,
            )),
        );
        samples.push({ entry, feedback });
        await button("Pause simulation").click();
        await button("Discard session").click();
        await button("Discard and exit").click();
        await expect(button("Start simulation")).toBeVisible();
      }
      const result = {
        profile,
        channel: process.env.PW_CHANNEL || "chrome",
        version: browser.version(),
        samples,
        overTarget: samples.filter(
          ({ entry, feedback }) => entry > 3000 || feedback > 200,
        ).length,
      };
      console.log(JSON.stringify(result));
      await info.attach("timings", {
        contentType: "application/json",
        body: JSON.stringify(result),
      });
    },
  );
