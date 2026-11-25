"""Compare two data/tokyo.json files. Prints a Markdown summary; exit 0 if changed, 1 if unchanged."""
import json, sys

def load(p):
    try:
        offices = json.load(open(p))["offices"]
    except (FileNotFoundError, json.JSONDecodeError):
        return {}
    return {d["id"]: dict(d, office=o["name"]) for o in offices for d in o["designs"]}

def strip(o):  # ignore the "updated" date when deciding whether anything changed
    return {k: v for k, v in o.items() if k != "updated"}

old, new = load(sys.argv[1]), load(sys.argv[2])
same_files = strip(json.load(open(sys.argv[1]))) == strip(json.load(open(sys.argv[2]))) if old else False
added = [new[i] for i in new if i not in old]
removed = [old[i] for i in old if i not in new]
changed = [new[i] for i in new if i in old and (new[i]["endsOn"], new[i]["startsOn"]) != (old[i]["endsOn"], old[i]["startsOn"])]

lines = [f"風景印共 {len(new)} 款（原本 {len(old)} 款）", ""]
for title, items, fmt in [
    ("新增", added, lambda d: f"{d['office']}（{d['startsOn'] or d['start'] or ''} 開始）"),
    ("從官網移除（已廢止）", removed, lambda d: d["office"]),
    ("廢止日或開始日有變動", changed, lambda d: f"{d['office']}（廢止 {d['endsOn'] or '—'}／開始 {d['startsOn'] or '—'}）"),
]:
    if items:
        lines += [f"### {title}（{len(items)}）"] + [f"- {fmt(d)}" for d in items] + [""]
if same_files:
    lines.append("資料沒有變動。")
elif not (added or removed or changed):
    lines.append("郵局地址、座標或圖案說明等細節有更新。")
print("\n".join(lines))
sys.exit(1 if same_files else 0)
