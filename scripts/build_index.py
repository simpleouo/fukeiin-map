"""Build data/index.json: the list of countries and regions that have data.

Usage: python3 scripts/build_index.py
The new static site (site/) reads this file to know which region pages to generate.
To add a region, append it to REGIONS and point it at its data file.
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
# (country, region slug, data file relative to the repo root)
REGIONS = [("jp", "tokyo", "data/tokyo.json")]

out = {"countries": {}}
for country, region, path in REGIONS:
    d = json.loads((ROOT / path).read_text())
    offices = d["offices"]
    lngs = [o["lng"] for o in offices]; lats = [o["lat"] for o in offices]
    out["countries"].setdefault(country, {"regions": {}})["regions"][region] = {
        "file": path,
        "updated": d["updated"],
        "offices": len(offices),
        "designs": sum(len(o["designs"]) for o in offices),
        "areas": len({o["area"] for o in offices}),
        "bbox": [min(lngs), min(lats), max(lngs), max(lats)],
    }
(ROOT / "data/index.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
print(json.dumps(out, ensure_ascii=False))
