// robots.txt needs the full sitemap URL, which depends on the domain (SITE_URL).
import type { APIRoute } from "astro";
import { withBase } from "../data/regions";
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL(withBase("/sitemap-index.xml"), site).href}\n`, { headers: { "Content-Type": "text/plain" } });
