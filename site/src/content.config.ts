import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Guide articles: src/content/guide/<lang>/<slug>.md
// country: leave out for general guides, or "jp" for guides shown on the Japan page.
// draft: true → only shown while developing (npm run dev), not in the built site.
const guide = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/guide" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    country: z.string().optional(),
    order: z.number().default(100),
    draft: z.boolean().default(false),
    updated: z.string().optional(),
  }),
});
export const collections = { guide };
