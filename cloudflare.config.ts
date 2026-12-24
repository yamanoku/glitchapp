import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "glitch",
    compatibilityDate: "2026-12-22",
    workersDev: true,
    domains: ["glitch.yamanoku.app"],
    assets: {
      htmlHandling: "auto-trailing-slash",
    },
  },
});
