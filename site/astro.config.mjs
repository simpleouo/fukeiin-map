import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// The real domain is not decided yet. Set SITE_URL when deploying, e.g. SITE_URL=https://example.com npm run build
const site = process.env.SITE_URL || "http://localhost:4321";

export default defineConfig({
  site,
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [
    sitemap({
      i18n: { defaultLocale: "zh", locales: { zh: "zh-Hant", ja: "ja", en: "en" } },
      // "/" shows the same page as /zh/ (its canonical points there), so only list /zh/
      filter: (page) => new URL(page).pathname !== "/",
    }),
  ],
});
