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
      (
        await page.request.post("/api/student", { data: { op: "list" } })
      ).status(),
    ).toBe(404);
    expect(
      await (await page.request.get("/practice-catalog.json")).json(),
    ).toEqual([]);
  });
} else {
  test("Local API enforces the session, request limits and independent clients", async ({
    request,
    baseURL,
  }) => {
    const send = (data: unknown) =>
      request.post("/api/student", { data, headers: { origin: baseURL! } });
    expect((await send({ op: "list" })).status()).toBe(401);
    expect(
      (
        await send({ op: "login", lab: null, name: "Alex", extra: "bad" })
      ).status(),
    ).toBe(400);
    expect(
      (await send({ op: "login", name: "x".repeat(65536) })).status(),
    ).toBe(413);
    const a = await (
      await send({ op: "login", lab: null, name: "Alex" })
    ).json();
    const b = await (
      await send({ op: "login", lab: null, name: "Sam" })
    ).json();
    expect((await send({ ...b, token: a.token, op: "list" })).status()).toBe(
      401,
    );
    expect((await send({ ...a, op: "list", owner: "Sam" })).status()).toBe(400);
    expect((await send({ ...a, op: "logout" })).ok()).toBeTruthy();
    expect((await send({ ...a, op: "begin" })).status()).toBe(401);
    expect(await (await send({ ...b, op: "list" })).json()).toEqual([]);
  });
  test("Lost save response can be retried once and deletion survives switching", async ({
    page,
  }) => {
    await page.goto("/student");
    await button(page, "Continue as Alex").click();
    await button(page, "Start practice").click();
    await button(page, "Start simulation").click();
    await button(page, "End").click();
    let lost = false;
    let delayed: unknown;
    await page.route("**/api/student", async (route) => {
      if (route.request().postDataJSON().op === "finish" && !lost) {
        delayed = route.request().postDataJSON();
        lost = true;
        const response = await route.fetch();
        expect(response.ok()).toBeTruthy();
        await route.abort();
      } else if (route.request().postDataJSON().op === "delete") {
        expect((await route.fetch()).ok()).toBeTruthy();
        await route.abort();
      } else await route.continue();
    });
    await button(page, "View debrief").click();
    await button(page, "Retry save").click();
    await expect(page.getByText("Summary saved.")).toBeVisible();
    await button(page, "Dashboard").click();
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await button(page, "Delete summary").click();
    await button(page, "Cancel").click();
    await button(page, "Delete summary").click();
    await button(page, "Confirm deletion").click();
    await expect(page.getByText(/Deletion not confirmed/)).toBeVisible();
    await expect(page.getByText(/No completed practices/)).toBeVisible();
    const replay = await page.request.post("/api/student", {
      headers: { origin: new URL(page.url()).origin },
      data: delayed as object,
    });
    expect(replay.status()).toBe(404);
    await button(page, "Switch to Sam").click();
    await button(page, "Switch to Alex").click();
    await expect(page.getByText(/No completed practices/)).toBeVisible();
  });
  test("Guest practice works when the profile service is offline", async ({
    page,
  }) => {
    await page.route("**/api/student", (route) => route.abort());
    await page.goto("/student");
    await button(page, "Continue as Sam").click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText(
      "Profile service unavailable",
    );
    await page.getByRole("link", { name: "Continue as guest" }).click();
    await button(page, "Start simulation").click();
    await expect(button(page, "Pause simulation")).toBeVisible();
  });
  test("Expiring mid-practice removes the workspace and active session", async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto("/student", { waitUntil: "networkidle" });
    await button(page, "Continue as Alex").click();
    await button(page, "Start practice").click();
    await button(page, "Start simulation").click();
    await button(page, "Pause simulation").click();
    await expect(button(page, "Resume")).toBeVisible();
    await page.clock.fastForward(901000);
    await expect(page.getByText(/Session expired/)).toBeVisible();
    await expect(button(page, "Resume")).toHaveCount(0);
  });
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
    await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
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
    await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
    await page.getByRole("link", { name: "Continue as guest" }).click();
    await expect(button(page, "Start simulation")).toBeVisible();
  });
}

if (process.env.CATALOG_TEST_DIR) {
  test("A delayed history response cannot replace the next profile", async ({
    page,
  }) => {
    await page.goto("/student");
    await button(page, "Continue as Alex").click();
    for (const name of [
      "Start practice",
      "Start simulation",
      "End",
      "View debrief",
    ])
      await button(page, name).click();
    await expect(page.getByText("Summary saved.")).toBeVisible();
    const held = Promise.withResolvers<void>();
    const release = Promise.withResolvers<void>();
    const delivered = Promise.withResolvers<void>();
    await page.route("**/api/student", async (route) => {
      if (route.request().postDataJSON().op !== "list") return route.continue();
      const response = await route.fetch();
      if ((await response.json()).length) {
        held.resolve();
        await release.promise;
        await route.fulfill({ response });
        delivered.resolve();
      } else await route.fulfill({ response });
    });
    await button(page, "Dashboard").click();
    await held.promise;
    try {
      await button(page, "Switch to Sam").click();
      await expect(page.getByText(/No completed practices/)).toBeVisible();
    } finally {
      release.resolve();
    }
    await delivered.promise;
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { name: /Sam/ })).toBeVisible();
    await expect(page.getByText(/No completed practices/)).toBeVisible();
    await expect(page.getByRole("listitem")).toHaveCount(0);
  });
  test("Local requests verify origin, format, privacy and concurrent replay", async ({
    request,
    baseURL,
  }) => {
    const headers = { origin: baseURL! };
    const post = (data: object) =>
      request.post("/api/student", { data, headers });
    const input = { op: "login", lab: null, name: "Alex" };
    for (const origin of ["null", "https://example.invalid"]) {
      const denied = await request.post("/api/student", {
        data: input,
        headers: { origin },
      });
      expect(denied.status()).toBe(403);
      expect(denied.headers()["cache-control"]).toContain("no-store");
    }
    expect(
      (await request.post("/api/student", { data: "{}", headers })).status(),
    ).toBe(403);
    const login = await post(input);
    expect(login.headers()["cache-control"]).toBe("private, no-store");
    const session = await login.json();
    const { id } = await (await post({ ...session, op: "begin" })).json();
    const { createOrientation } = await import("../src/engine/ambulance");
    const runtime = createOrientation(undefined, {
      id: "m3b-synthetic",
      version: "1.0.0",
    });
    const started = runtime.transition(runtime.initial(), {
      key: "start",
      action: "start",
    }).state;
    const complete = runtime.transition(started, {
      key: "end",
      action: "end",
    }).state;
    const finish = {
      ...session,
      id,
      op: "finish",
      snapshot: runtime.snapshot(complete),
    };
    const responses = await Promise.all([post(finish), post(finish)]);
    expect(responses.map((r) => r.status())).toEqual([200, 200]);
    const row = await responses[0].json();
    expect(await responses[1].json()).toEqual(row);
    expect(await (await post({ ...session, op: "list" })).json()).toEqual([
      row,
    ]);
    expect((await post({ ...session, id, op: "delete" })).ok()).toBeTruthy();
    expect((await post(finish)).status()).toBe(404);
    expect(await (await post({ ...session, op: "list" })).json()).toEqual([]);
  });
  test("Discard recovers the final slot even after a failed request", async ({
    page,
    baseURL,
  }) => {
    await page.goto("/student");
    const login = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/student") &&
        r.request().postDataJSON().op === "login",
    );
    await button(page, "Continue as Alex").click();
    const session = await (await login).json();
    const send = (op: string, id?: string) =>
      page.request.post("/api/student", {
        headers: { origin: baseURL! },
        data: { ...session, op, id },
      });
    for (let i = 0; i < 99; i++)
      expect((await send("begin")).ok()).toBeTruthy();
    await button(page, "Start practice").click();
    await button(page, "Start simulation").click();
    await button(page, "Pause simulation").click();
    expect((await send("begin")).status()).toBe(429);
    await button(page, "Discard session").click();
    let lost = false;
    await page.route("**/api/student", async (route) => {
      if (!lost && route.request().postDataJSON().op === "discard") {
        lost = true;
        await route.abort();
      } else await route.continue();
    });
    await button(page, "Discard and exit").click();
    await button(page, "Start simulation").click();
    await expect(button(page, "Pause simulation")).toBeVisible();
    expect(lost).toBeTruthy();
    await button(page, "Pause simulation").click();
    await button(page, "Discard session").click();
    const released = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/student") &&
        r.request().postDataJSON().op === "discard",
    );
    await button(page, "Discard and exit").click();
    expect((await released).ok()).toBeTruthy();
    expect((await send("begin")).ok()).toBeTruthy();
    await button(page, "Start simulation").click();
    await expect(page.getByText(/Practice limit reached/)).toBeVisible();
    await button(page, "Dashboard").click();
    await page.getByRole("link", { name: "Continue as guest" }).click();
    await button(page, "Start simulation").click();
    await expect(button(page, "Pause simulation")).toBeVisible();
  });
}
