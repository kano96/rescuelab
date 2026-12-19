import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3196";
const isolated = process.env.CATALOG_TEST_DIR;
if (isolated && !/^\.next\/catalog-[a-zA-Z0-9]{6}$/.test(isolated))
  throw Error("Invalid test directory");
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 30000,
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL || "chrome",
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  webServer: [
    ...(isolated
      ? [
          {
            command: "npm start -- -p 3197",
            url: "http://127.0.0.1:3197",
            reuseExistingServer: false,
          },
        ]
      : []),
    {
      command: isolated
        ? "npm start -- -p 3196 " + isolated
        : "npm start -- -p 3196",
      url: baseURL,
      reuseExistingServer: false,
      env: { NEXT_TELEMETRY_DISABLED: "1" },
    },
  ],
});
