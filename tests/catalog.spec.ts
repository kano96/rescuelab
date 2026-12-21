import { test, expect } from "@playwright/test";
import { createOrientation } from "../src/engine/ambulance";
const entry = { id: "m3b-synthetic", version: "1.0.0" };
const runtime = createOrientation(undefined, entry);
const key = "rescuelab:practice:m3b-synthetic:1.0.0";
const url = "/ambulance?case=m3b-synthetic&version=1.0.0";
const isolated = Boolean(process.env.CATALOG_TEST_DIR);
test("Only an exact available selection can open a saved practice", async ({
  page,
}) => {
  const state = runtime.transition(runtime.initial(), {
    action: "start",
    key: "s",
  }).state;
  await page.addInitScript((snapshot) => {
    const query = new URLSearchParams(location.search);
    const scenario = query.get("case");
    const version = query.get("version");
    if (scenario && version)
      sessionStorage.setItem(
        "rescuelab:practice:" + scenario + ":" + version,
        JSON.stringify({ ...snapshot, scenario, version }),
      );
  }, runtime.snapshot(state));
  const blocked = ["m3b-withdrawn", "m3b-missing", "m3b-stale"].map((id) =>
    url.replace(entry.id, id),
  );
  blocked.push(
    url.replace(entry.version, "0.9.0"),
    url + "&draft=1",
    url + "&case=m3b-synthetic",
    "/ambulance?case=m3b-synthetic",
    "/ambulance?version=1.0.0",
  );
  if (!isolated) blocked.push(url);
  for (const path of blocked) {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { name: "Practice unavailable" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Resume|Start simulation/ }),
    ).toHaveCount(0);
  }
  await page.reload();
  await page.getByRole("link", { name: "Return to orientation" }).click();
  await expect(
    page.getByRole("button", { name: "Start simulation" }),
  ).toBeVisible();
  await expect(page.locator(".scenarioSwitch")).toHaveCount(isolated ? 1 : 0);
});
if (isolated)
  test("Synthetic identity survives recovery and matches replay through retry", async ({
    page,
  }) => {
    const button = (name: string | RegExp) =>
      page.getByRole("button", { name, exact: true });
    const saved = async () =>
      runtime.replay(
        JSON.parse(
          await page.evaluate((key) => sessionStorage.getItem(key)!, key),
        ),
      );
    await page.goto("/ambulance");
    await expect(page.locator(".scenarioSwitch a")).toHaveCount(2);
    await page.getByRole("link", { name: /m3b-synthetic/ }).click();
    await expect(page).toHaveURL(url);
    const label = page.getByText(
      /Synthetic orientation · m3b-synthetic · v1.0.0/,
    );
    await expect(label).toBeVisible();
    await button("Start simulation").click();
    await button("What should I call you?").click();
    await button("Connect sensor").click();
    await button("Pause simulation").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.reload();
    await button("Resume").click();
    await expect(label).toBeVisible();
    await expect(button("Disconnect")).toBeVisible();
    await button("End").click();
    await button("View debrief").click();
    await expect(label).toBeVisible();
    const replay = await saved();
    expect(replay.phase).toBe("complete");
    expect(replay.events.some((e) => e.action === "name")).toBe(true);
    const event = replay.events.find((e) => e.action === "connect")!;
    await button(/^Equipment \d+$/).click();
    await expect(page.getByRole("status")).toContainText("#" + event.seq);
    await expect(page.getByRole("status")).toContainText(event.message);
    await button("Try again").click();
    await expect(button("Connect sensor")).toBeEnabled();
    expect(
      (await saved()).events
        .filter((e) => e.action !== "tick")
        .map((e) => e.action),
    ).toEqual(["start"]);
    await expect(label).toBeVisible();
  });
