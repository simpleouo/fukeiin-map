// Runs on every content page after it loads. The lists are already in the HTML (for Google);
// this adds what only this phone knows: which designs you collected (same store as the map page).
//
// Markup it looks for:
//   [data-progress][data-ids="1,2,3"]  → fills [data-got], sets .bar i width
//   [data-tile-ids="1,2"]              → fills [data-tile-got] with "・已收集 n" when n > 0
//   li[data-office-ids="1,2"]          → adds class done / partial
//   [data-expires="YYYY-MM-DD"]        → hidden once that day has passed (soon-to-end / new-design notices)
//   [data-filter] buttons + [data-count] → 全部／未收集／已收集 filter on the area page
const STORE_KEY = "fukeiin.collected.v1"; // { [designId]: "YYYY-MM-DD" } — shared with the map, do not rename

function load(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {}; } catch { return {}; }
}
const ids = (s: string | undefined) => (s ? s.split(",").filter(Boolean) : []);
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();

export function applyCollected() {
  const got = load();
  const count = (list: string[]) => list.filter((id) => got[id]).length;

  document.querySelectorAll<HTMLElement>("[data-progress]").forEach((el) => {
    const list = ids(el.dataset.ids), n = count(list);
    el.querySelectorAll<HTMLElement>("[data-got]").forEach((x) => (x.textContent = String(n)));
    const bar = el.querySelector<HTMLElement>(".bar i");
    if (bar) bar.style.width = list.length ? `${(n / list.length) * 100}%` : "0";
  });

  document.querySelectorAll<HTMLElement>("[data-tile-ids]").forEach((el) => {
    const n = count(ids(el.dataset.tileIds));
    const slot = el.querySelector<HTMLElement>("[data-tile-got]");
    if (slot && n) slot.innerHTML = `・<span class="got">✓${n}</span>`;
  });

  const tally = { all: 0, todo: 0, done: 0 };
  document.querySelectorAll<HTMLElement>("li[data-office-ids]").forEach((li) => {
    const list = ids(li.dataset.officeIds), n = count(list);
    const done = list.length > 0 && n === list.length;
    li.classList.toggle("done", done);
    li.classList.toggle("partial", n > 0 && !done);
    tally.all++; tally[done ? "done" : "todo"]++;
  });
  document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => (el.textContent = String(tally[el.dataset.count as keyof typeof tally])));

  document.querySelectorAll<HTMLElement>("[data-expires]").forEach((el) => { if (el.dataset.expires! < today) el.hidden = true; });

  const buttons = document.querySelectorAll<HTMLButtonElement>("[data-filter]");
  buttons.forEach((b) => b.addEventListener("click", () => {
    buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const f = b.dataset.filter;
    document.querySelectorAll<HTMLElement>("li[data-office-ids]").forEach((li) => {
      const done = li.classList.contains("done");
      li.hidden = f === "todo" ? done : f === "done" ? !done : false;
    });
  }));
}
