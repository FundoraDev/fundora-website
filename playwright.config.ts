import { defineConfig } from "@playwright/test";

// Uses the installed Chrome (no browser download). Start the app first:
//   NEXT_PUBLIC_FX=1 npm run dev -- -p 3456
export default defineConfig({
  testDir: "./tests",
  timeout: 120_000,
  workers: 4,
  reporter: [["list"], ["json", { outputFile: "tests/.results.json" }]],
  use: { baseURL: process.env.FX_URL ?? "http://localhost:3456", channel: "chrome", headless: true },
});
