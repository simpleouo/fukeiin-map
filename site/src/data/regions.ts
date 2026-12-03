// Reads the shared data in the repo root (../data) at build time and shapes it for the pages.
import fs from "node:fs";
import path from "node:path";
import jpNames from "../i18n/names/jp.json";

const REPO = path.resolve(process.cwd(), "..");
const readJson = (p: string) => JSON.parse(fs.readFileSync(path.join(REPO, p), "utf8"));

export interface Design { id: number; start: string | null; hasNote: boolean; endsOn: string | null; startsOn: string | null; url: string }
export interface Office { id: number; name: string; zip: string | null; address: string; area: string; lng: number; lat: number; approx: boolean; designs: Design[] }
export interface Name { slug: string; ja: string; zh: string; en: string; group?: string }

// Same rules as the map page (index.html): a design whose abolish date has passed is gone,
// and "soon" means abolished within 45 days or a new design starting within 45 days (or started in the last 14).
export const SOON_DAYS = 45;
const d = new Date();
export const TODAY = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daysUntil = (x: string | null) => (x ? Math.round((+new Date(x) - +new Date(TODAY)) / 864e5) : null);
export const currentDesigns = (o: Office) => o.designs.filter((x) => !(x.endsOn && x.endsOn < TODAY));

const NAMES: Record<string, typeof jpNames> = { jp: jpNames };
export const INDEX: { countries: Record<string, { regions: Record<string, { file: string; updated: string; offices: number; designs: number; areas: number; bbox: number[] }> }> } = readJson("data/index.json");

export const names = (country: string) => NAMES[country];

export interface Area { name: Name; offices: Office[]; designIds: number[]; center: [number, number] }
export interface Region { country: string; slug: string; name: Name; updated: string; offices: Office[]; areas: Area[]; designIds: number[] }

const cache = new Map<string, Region>();
export function region(country: string, slug: string): Region {
  const key = `${country}-${slug}`;
  if (cache.has(key)) return cache.get(key)!;
  const meta = INDEX.countries[country].regions[slug];
  const raw = readJson(meta.file);
  const offices: Office[] = raw.offices.filter((o: Office) => currentDesigns(o).length > 0);
  const n = names(country);
  const list: Name[] = (n.areas as Record<string, { list: Name[] }>)[slug].list;
  const areas: Area[] = list.map((name) => {
    const os = offices.filter((o) => o.area === name.ja).sort((a, b) => a.name.localeCompare(b.name, "ja"));
    const c: [number, number] = os.length ? [os.reduce((s, o) => s + o.lng, 0) / os.length, os.reduce((s, o) => s + o.lat, 0) / os.length] : [0, 0];
    return { name, offices: os, designIds: os.flatMap((o) => currentDesigns(o).map((x) => x.id)), center: c };
  }).filter((a) => a.offices.length > 0);
  const missing = offices.filter((o) => !list.some((a) => a.ja === o.area));
  if (missing.length) throw new Error(`Area not in names/${country}.json: ${[...new Set(missing.map((o) => o.area))].join(", ")}`);
  const r: Region = { country, slug, name: n.regions.find((x) => x.slug === slug) as Name, updated: raw.updated, offices, areas,
    designIds: areas.flatMap((a) => a.designIds) };
  cache.set(key, r);
  return r;
}

/** Every region that has data: [{ country, region }] */
export const allRegions = () => Object.entries(INDEX.countries).flatMap(([country, c]) => Object.keys(c.regions).map((slug) => region(country, slug)));

export interface SoonItem { office: Office; area: Area; region: Region; kind: "end" | "new"; date: string }
export function soonItems(regions: Region[]): SoonItem[] {
  const out: SoonItem[] = [];
  for (const r of regions) for (const a of r.areas) for (const o of a.offices) for (const x of currentDesigns(o)) {
    const e = daysUntil(x.endsOn), s = daysUntil(x.startsOn);
    if (e !== null && e >= 0 && e <= SOON_DAYS) out.push({ office: o, area: a, region: r, kind: "end", date: x.endsOn! });
    if (s !== null && s >= -14 && s <= SOON_DAYS) out.push({ office: o, area: a, region: r, kind: "new", date: x.startsOn! });
  }
  return out.sort((p, q) => p.date.localeCompare(q.date));
}

/** The closest other areas in the same region, by the average position of their offices. */
export function nearbyAreas(r: Region, a: Area, n = 4) {
  const dist = (p: [number, number], q: [number, number]) => Math.hypot((p[0] - q[0]) * Math.cos((p[1] * Math.PI) / 180), p[1] - q[1]);
  return r.areas.filter((x) => x !== a).sort((p, q) => dist(a.center, p.center) - dist(a.center, q.center)).slice(0, n);
}

/** Earliest start year among an office's current designs. */
export const startYear = (o: Office) => currentDesigns(o).map((x) => x.start).filter(Boolean).sort()[0]?.slice(0, 4) ?? "";

/** Offices as "designId,designId;designId;…" for [data-offices] (collected.ts counts an office as done when all its designs are). */
export const officeIds = (offices: Office[]) => offices.map((o) => currentDesigns(o).map((x) => x.id).join(",")).join(";");

/** "/zh/" → "/fukeiin-map/zh/" when the site is built into a sub-folder (BASE_PATH, see astro.config.mjs). */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
export const withBase = (p: string) => BASE + p;

/** Page paths (with the base folder) */
export const paths = {
  home: (lang: string) => withBase(`/${lang}/`),
  country: (lang: string, c: string) => withBase(`/${lang}/${c}/`),
  region: (lang: string, r: Region) => withBase(`/${lang}/${r.country}/${r.slug}/`),
  area: (lang: string, r: Region, a: Area) => withBase(`/${lang}/${r.country}/${r.slug}/${a.name.slug}/`),
  guide: (lang: string, slug: string) => withBase(`/${lang}/guide/${slug}/`),
};
/** Map links. The map page reads these query parameters. */
export function mapLink(opts: { lang: string; office?: Office; area?: Area; from?: string; back?: string }) {
  const q = new URLSearchParams();
  if (opts.office) q.set("office", String(opts.office.id));
  if (opts.area) q.set("area", opts.area.name.ja);
  if (opts.from) q.set("from", opts.from);
  if (opts.back) q.set("back", opts.back);
  if (opts.lang !== "zh") q.set("lang", opts.lang);
  const s = q.toString();
  return withBase(`/map/${s ? "?" + s : ""}`);
}
