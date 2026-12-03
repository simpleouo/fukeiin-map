// Runs on every content page after it loads. The lists are already in the HTML (for Google);
// this adds what only this phone knows: which designs you collected (same store as the map page).
//
// Markup it looks for (none of these may be nested inside another of the same kind):
//   [data-progress][data-ids="1,2,3"]   → fills [data-got] inside, sets .bar i width (counts designs)
//   [data-ring][data-ids="1,2"]          → progress ring: .fg stroke, [data-pct] (counts designs)
//   [data-offices="1,2;3;4"]            → offices (";") made of designs (","): fills [data-done], .bar i width,
//                                           adds .complete when every office is done, picks the [data-note] text
//   li[data-office-ids="1,2"]           → adds class done / partial, fills [data-li-got]
//   [data-filter] buttons + [data-count] → 全部／未收集／已收集 filter on the area page; [data-empty="todo|done"]
//   [data-expires="YYYY-MM-DD"]         → hidden once that day has passed (soon-to-end / new-design notices)
//   [data-stamps] + script#design-names  → the last 4 collected stamps (home page)
//   [data-more="<grid id>"] buttons      → show the rest of a long group of area cards
const STORE_KEY = "fukeiin.collected.v1"; // { [designId]: "YYYY-MM-DD" } — shared with the map, do not rename

function load(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {}; } catch { return {}; }
}
const ids = (s: string | undefined) => (s ? s.split(",").filter(Boolean) : []);
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const fill = (tpl: string | undefined, vars: Record<string, string | number>) => (tpl ?? "").replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
// Set widths a frame later so the CSS transition plays
const later = (f: () => void) => requestAnimationFrame(() => requestAnimationFrame(f));

export function applyCollected() {
  const got = load();
  const count = (list: string[]) => list.filter((id) => got[id]).length;
  const setBar = (el: Element, ratio: number) => {
    const bar = el.querySelector<HTMLElement>(".bar i");
    if (bar) later(() => (bar.style.width = `${ratio * 100}%`));
  };

  document.querySelectorAll<HTMLElement>("[data-progress]").forEach((el) => {
    const list = ids(el.dataset.ids), n = count(list);
    el.querySelectorAll<HTMLElement>("[data-got]").forEach((x) => (x.textContent = n.toLocaleString("en-US")));
    setBar(el, list.length ? n / list.length : 0);
  });

  document.querySelectorAll<HTMLElement>("[data-ring]").forEach((el) => {
    const list = ids(el.dataset.ids), pct = list.length ? Math.round((count(list) / list.length) * 100) : 0;
    const fg = el.querySelector<SVGCircleElement>(".fg");
    if (fg) later(() => (fg.style.strokeDashoffset = String(326.7 * (1 - pct / 100))));
    el.querySelectorAll<HTMLElement>("[data-pct]").forEach((x) => (x.textContent = `${pct}%`));
    el.setAttribute("aria-label", `${el.dataset.label ?? ""} ${pct}%`);
  });

  document.querySelectorAll<HTMLElement>("[data-offices]").forEach((el) => {
    const offices = (el.dataset.offices ?? "").split(";").map(ids).filter((l) => l.length);
    const done = offices.filter((l) => count(l) === l.length).length, all = offices.length;
    el.querySelectorAll<HTMLElement>("[data-done]").forEach((x) => (x.textContent = done.toLocaleString("en-US")));
    setBar(el, all ? done / all : 0);
    el.classList.toggle("complete", all > 0 && done === all);
    const note = el.querySelector<HTMLElement>("[data-note]");
    if (note) {
      const d = note.dataset, vars = { pct: all ? Math.round((done / all) * 1000) / 10 : 0, left: all - done };
      note.textContent = fill(done === 0 ? d.noteZero : done === all ? d.noteAll : (d.noteLeft ?? d.noteSome), vars);
    }
  });

  const tally = { all: 0, todo: 0, done: 0 };
  document.querySelectorAll<HTMLElement>("li[data-office-ids]").forEach((li) => {
    const list = ids(li.dataset.officeIds), n = count(list);
    const done = list.length > 0 && n === list.length;
    li.classList.toggle("done", done);
    li.classList.toggle("partial", n > 0 && !done);
    li.querySelectorAll<HTMLElement>("[data-li-got]").forEach((x) => (x.textContent = String(n)));
    tally.all++; tally[done ? "done" : "todo"]++;
  });
  document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => (el.textContent = String(tally[el.dataset.count as keyof typeof tally])));

  document.querySelectorAll<HTMLElement>("[data-expires]").forEach((el) => { if (el.dataset.expires! < today) el.hidden = true; });
  // A list whose every notice has expired disappears with them
  document.querySelectorAll<HTMLElement>("[data-soon]").forEach((box) => {
    const left = box.querySelectorAll("[data-expires]:not([hidden])").length;
    const none = box.querySelector<HTMLElement>("[data-soon-none]");
    if (none) none.hidden = left > 0; else if (!left) box.hidden = true;
  });

  const buttons = document.querySelectorAll<HTMLButtonElement>("[data-filter]");
  buttons.forEach((b) => b.addEventListener("click", () => {
    buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const f = b.dataset.filter;
    let shown = 0;
    document.querySelectorAll<HTMLElement>("li[data-office-ids]").forEach((li) => {
      const done = li.classList.contains("done");
      li.hidden = f === "todo" ? done : f === "done" ? !done : false;
      if (!li.hidden) shown++;
    });
    document.querySelectorAll<HTMLElement>("[data-empty]").forEach((x) => (x.hidden = shown > 0 || x.dataset.empty !== f));
  }));

  document.querySelectorAll<HTMLButtonElement>("[data-more]").forEach((b) => b.addEventListener("click", () => {
    const grid = document.getElementById(b.dataset.more!);
    const open = !!grid?.classList.toggle("open");
    b.textContent = (open ? b.dataset.less : b.dataset.label) ?? "";
    b.setAttribute("aria-expanded", String(open));
  }));

  const stamps = document.querySelector<HTMLElement>("[data-stamps]");
  const namesEl = document.getElementById("design-names");
  if (stamps && namesEl) {
    const names: Record<string, string> = JSON.parse(namesEl.textContent || "{}");
    const recent = Object.entries(got).filter(([id]) => names[id]).sort((a, b) => String(b[1]).localeCompare(String(a[1]))).slice(0, 4);
    stamps.innerHTML = recent.map(([id, date]) => `<div class="slot"><div class="st">${stampSvg(names[id], String(date).replace(/-/g, "."))}</div><div class="nm" title="${esc(names[id])}">${esc(names[id])}</div><div class="dt">${esc(String(date))}</div></div>`).join("")
      + Array.from({ length: 4 - recent.length }, () => `<div class="slot empty"><div class="st" aria-hidden="true">＋</div></div>`).join("");
    document.querySelectorAll<HTMLElement>("[data-stamps-empty]").forEach((x) => (x.hidden = recent.length > 0));
  }
}

// The collected stamp: a double-ring seal with the office name on the top arc and the date on the bottom
// (same drawing as the map page). Uses the #rough filter defined in the layout.
let stampN = 0;
function stampSvg(name: string, date: string) {
  const u = "h" + (++stampN), n = [...name].length, fs = n <= 7 ? 11.5 : n <= 9 ? 10 : n <= 11 ? 9 : 8;
  return `<svg viewBox="0 0 120 120" style="transform:rotate(-7deg)" role="img" aria-label="${esc(name)} ${esc(date)}">
    <defs><path id="t${u}" d="M19 60A41 41 0 0 1 101 60"/><path id="b${u}" d="M8 60A52 52 0 0 0 112 60"/></defs>
    <g filter="url(#rough)" fill="currentColor" stroke="currentColor" font-family="var(--serif)">
      <circle cx="60" cy="60" r="57" fill="none" stroke-width="3.2"/><circle cx="60" cy="60" r="34" fill="none" stroke-width="1.2"/>
      <text stroke="none" font-size="${fs}" font-weight="700" text-anchor="middle"><textPath href="#t${u}" startOffset="50%" textLength="${Math.min(n * fs * 1.08, 118)}" lengthAdjust="spacing">${esc(name)}</textPath></text>
      <text stroke="none" font-size="10" font-weight="700" text-anchor="middle" letter-spacing="1" font-family="var(--font)"><textPath href="#b${u}" startOffset="50%">${esc(date)}</textPath></text>
      <text stroke="none" x="60" y="62" font-size="25" font-weight="700" text-anchor="middle">〒</text>
      <text stroke="none" x="60" y="80" font-size="10" font-weight="700" text-anchor="middle" letter-spacing="2">風景印</text>
    </g></svg>`;
}
