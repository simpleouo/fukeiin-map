// robots.txt needs the full sitemap URL, which depends on the domain (SITE_URL).
import type { APIRoute } from "astro";
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap-index.xml", site).href}\n`, { headers: { "Content-Type": "text/plain" } });
