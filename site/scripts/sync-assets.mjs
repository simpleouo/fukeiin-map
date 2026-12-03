// Copy the shared data and MapLibre from the repo root into public/, so the built site is self-contained.
// The repo root keeps them for the old GitHub Pages site (index.html), which still runs until we switch over.
import { cpSync, mkdirSync, readFileSync } from "node:fs";
const root = new URL("../../", import.meta.url);
const pub = new URL("../public/", import.meta.url);
const index = JSON.parse(readFileSync(new URL("data/index.json", root)));
mkdirSync(new URL("data/", pub), { recursive: true });
cpSync(new URL("data/index.json", root), new URL("data/index.json", pub));
for (const c of Object.values(index.countries))
  for (const r of Object.values(c.regions)) cpSync(new URL(r.file, root), new URL(r.file, pub));
cpSync(new URL("vendor/", root), new URL("map/vendor/", pub), { recursive: true });
console.log("synced data/ and map/vendor/ into public/");
