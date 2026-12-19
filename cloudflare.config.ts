import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  accountId: "3c5c947ef831fc69bb3ec45dfda71f20",
  worker: defineWorker({
    name: "web",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-19",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      VINEXT_KV_CACHE: bindings.kv({ id: "02fa7ae2d23d443894dc0b25ec4a4146" }),
      CMS_KV: bindings.kv({ id: "e709da742d2c4c418832d4f495205e56" }),
    },
  }),
});
