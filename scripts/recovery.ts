// Rehearse a local replacement without checking out files over the working tree.
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { once } from "node:events";
import assert from "node:assert/strict";
import { chromium, expect, type Browser } from "@playwright/test";
import { createOrientation } from "../src/engine/ambulance";

const previous = "f316679ea435cf33a0ee216e98c45685a4fa82fc";
const next = "node_modules/next/dist/bin/next";
const port = "3198";
const origin = "http://127.0.0.1:" + port;
function buildPrevious() {
  const dir = mkdtempSync(".next/rollback-");
  const names = execFileSync(
    "git",
    [
      "ls-tree",
      "-r",
      "--name-only",
      previous,
      "--",
      "src",
      "public",
      "package.json",
      "tsconfig.json",
      "next.config.ts",
    ],
    { encoding: "utf8" },
  )
    .trim()
    .split(/\r?\n/);
  for (const name of names) {
    const dest = join(dir, name);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(
      dest,
      execFileSync("git", ["show", previous + ":" + name], {
        maxBuffer: 32 * 1024 * 1024,
      }),
    );
  }
  execFileSync(process.execPath, [next, "build", dir, "--webpack"], {
    stdio: "inherit",
  });
  return dir;
}
async function serve(dir: string, check: () => Promise<void>) {
  const child = spawn(
    process.execPath,
    [next, "start", dir, "-H", "127.0.0.1", "-p", port],
    { stdio: ["ignore", "pipe", "inherit"], windowsHide: true },
  );
  const exited = once(child, "exit");
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(Error("Local startup timed out")),
        30000,
      );
      child.stdout.on("data", (chunk) => {
        if (String(chunk).includes("Ready in")) {
          clearTimeout(timer);
          resolve();
        }
      });
      child.once("exit", () => {
        clearTimeout(timer);
        reject(Error("Local startup failed"));
      });
    });
    await check();
  } finally {
    if (child.exitCode === null) child.kill();
    await exited;
  }
}
async function guestSmoke(browser: Browser) {
  const page = await browser.newPage();
  try {
    await page.goto(origin + "/", { waitUntil: "networkidle" });
    await page.getByRole("link", { name: "Try a scenario" }).click();
    const click = (name: string) =>
      page.getByRole("button", { name, exact: true }).click();
    for (const name of [
      "Start simulation",
      "What should I call you?",
      "End",
      "View debrief",
      "Try again",
    ])
      await click(name);
    await expect(
      page.getByRole("button", { name: "Connect sensor" }),
    ).toBeEnabled();
    assert.equal(
      (await page.request.post(origin + "/api/student", { data: {} })).status(),
      404,
    );
  } finally {
    await page.close();
  }
}
async function run() {
  const isolated = process.argv[2];
  assert.match(isolated ?? "", /^\.next\/catalog-[a-zA-Z0-9]{6}$/);
  const rollback = buildPrevious();
  const browser = await chromium.launch({
    channel: process.env.PW_CHANNEL || "chrome",
  });
  try {
    const guest = await browser.newPage();
    const post = (data: object) =>
      guest.request.post(origin + "/api/student", {
        data,
        headers: { origin },
      });
    let session: object = {};
    await serve(isolated, async () => {
      await guest.goto(origin + "/ambulance", { waitUntil: "networkidle" });
      for (const name of [
        "Start simulation",
        "What should I call you?",
        "Pause simulation",
      ])
        await guest.getByRole("button", { name, exact: true }).click();
      await expect(guest.getByRole("dialog")).toBeVisible();
      session = await (
        await post({ op: "login", lab: null, name: "Alex" })
      ).json();
      const { id } = await (await post({ ...session, op: "begin" })).json();
      const runtime = createOrientation(undefined, {
        id: "m3b-synthetic",
        version: "1.0.0",
      });
      const start = runtime.transition(runtime.initial(), {
        action: "start",
        key: "a",
      }).state;
      const end = runtime.transition(start, { action: "end", key: "b" }).state;
      assert.equal(
        (
          await post({
            ...session,
            op: "finish",
            id,
            snapshot: runtime.snapshot(end),
          })
        ).status(),
        200,
      );
      assert.equal(
        (await (await post({ ...session, op: "list" })).json()).length,
        1,
      );
    });
    await serve(isolated, async () => {
      assert.equal((await post({ ...session, op: "list" })).status(), 401);
      const fresh = await (
        await post({ op: "login", lab: null, name: "Alex" })
      ).json();
      assert.deepEqual(await (await post({ ...fresh, op: "list" })).json(), []);
      await guest.reload({ waitUntil: "networkidle" });
      await guest.getByRole("button", { name: "Resume", exact: true }).click();
      await expect(
        guest.getByRole("button", { name: "What should I call you?" }),
      ).toBeDisabled();
      await guest.close();
      console.log(
        "Restart passed: old session rejected, new history empty, guest interview recovered",
      );
    });
    for (const dir of [".", rollback, "."]) {
      await serve(dir, () => guestSmoke(browser));
      console.log(
        "Guest smoke passed",
        dir === "." ? "candidate" : previous,
        readFileSync(join(dir, ".next/BUILD_ID"), "utf8"),
      );
    }
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
