import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// The real domain is not decided yet. Set SITE_URL when deploying, e.g. SITE_URL=https://example.com npm run build
const site = process.env.SITE_URL || "http://localhost:4321";
// When the site lives in a sub-folder (GitHub Pages: https://simpleouo.github.io/fukeiin-map/), set BASE_PATH=/fukeiin-map.
// Every internal link goes through paths / mapLink / withBase in src/data/regions.ts, so this is the only place to change.
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [
    sitemap({
      i18n: { defaultLocale: "zh", locales: { zh: "zh-Hant", ja: "ja", en: "en" } },
      // "/" shows the same page as /zh/ (its canonical points there), so only list /zh/
      filter: (page) => new URL(page).pathname.replace(/\/$/, "") !== base.replace(/\/$/, ""),
    }),
  ],
});
