// Hand-drawn SVG illustrations (from the design templates home.html / region.html / area.html).
// Drawn when the site is built; colours come from CSS variables so dark mode follows.
// Each page uses at most one banner, so the ids inside (bsky, bwin, bring) do not clash.

const rng = (seed: number) => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
type Rect = [number, number, number, number];

function blocks(seed: number, x0: number, x1: number, B: number, hmin: number, hmax: number, wmin: number, wmax: number, skip: [number, number][]) {
  const r = rng(seed), out: Rect[] = [];
  let x = x0;
  while (x < x1) {
    const w = wmin + r() * (wmax - wmin), h = hmin + r() * (hmax - hmin);
    if (!skip.some(([a, b]) => x + w > a && x < b)) out.push([x, B - h, w, h + 18]);
    x += w + r() * 6;
  }
  return out;
}
const rects = (a: Rect[], fill: string, op = 1) =>
  `<g fill="${fill}" opacity="${op}">${a.map(([x, y, w, h]) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`).join("")}</g>`;

function tower(cx: number, B: number, h: number, hw: number) { // 東京鐵塔
  const y1 = B - h * .4, y0 = B - h, w1 = hw * .26, xl = (y: number) => cx - hw + (hw - w1) * (B - y) / (B - y1), xr = (y: number) => 2 * cx - xl(y);
  const ya = B - (B - y1) * .32, yb = B - (B - y1) * .68;
  return `<g stroke="var(--tower)" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M${cx - hw} ${B} L${cx - w1} ${y1} L${cx} ${y0} L${cx + w1} ${y1} L${cx + hw} ${B}" stroke-width="3.4"/>
    <path d="M${xl(ya)} ${ya}H${xr(ya)}M${xl(yb)} ${yb}H${xr(yb)}M${xl(ya)} ${ya}L${xr(yb)} ${yb}M${xr(ya)} ${ya}L${xl(yb)} ${yb}" stroke-width="1.8"/>
    <path d="M${cx} ${y0}V${y0 - 22}" stroke-width="2"/></g>
    <g fill="var(--tower)"><rect x="${cx - w1 * .85}" y="${y1 - 7}" width="${w1 * 1.7}" height="7" rx="1.5"/><rect x="${cx - 5}" y="${y0 + (y1 - y0) * .34}" width="10" height="4.5" rx="1.5"/></g>`;
}
function skytree(cx: number, B: number, h: number) { // 晴空塔
  const hw = h * .04, p = (dx: number, y: number) => `${(cx + dx).toFixed(1)} ${(B - y).toFixed(1)}`;
  return `<g fill="var(--skytree)"><path d="M${p(-hw, 0)} L${p(-hw * .28, h * .35)} L${p(-hw * .2, h * .62)} L${p(-hw * .14, h * .84)} L${p(0, h)} L${p(hw * .14, h * .84)} L${p(hw * .2, h * .62)} L${p(hw * .28, h * .35)} L${p(hw, 0)}Z"/>
    <ellipse cx="${cx}" cy="${B - h * .66}" rx="${hw * .8}" ry="${hw * .36}"/><ellipse cx="${cx}" cy="${B - h * .53}" rx="${hw * .52}" ry="${hw * .26}"/>
    <rect x="${cx - .8}" y="${B - h * 1.12}" width="1.6" height="${h * .13}"/></g>`;
}
function postbox(x: number, y: number, s: number) { // 圓形郵筒
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 0V-50Q-26 -74 0 -74Q26 -74 26 -50V0Z" fill="var(--red)"/><rect x="-16" y="-52" width="32" height="5" rx="2.5" fill="#2A1512" opacity=".75"/>
    <text x="0" y="-16" text-anchor="middle" font-size="20" font-weight="700" fill="#F7F4EA" font-family="var(--serif)">〒</text><rect x="-30" y="-2" width="60" height="7" rx="3" fill="var(--forest)"/></g>`;
}
function seal(cx: number, cy: number, r: number) { // 風景印
  return `<g transform="rotate(-9 ${cx} ${cy})" filter="url(#rough)" fill="var(--red)" stroke="var(--red)">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke-width="2.6"/><circle cx="${cx}" cy="${cy}" r="${r * .62}" fill="none" stroke-width="1"/>
    <text stroke="none" font-size="${r * .21}" font-weight="700" font-family="var(--serif)" letter-spacing="1.2"><textPath href="#bring" startOffset="2%">風景印地圖・FUKEIIN・</textPath></text>
    <text stroke="none" x="${cx}" y="${cy + r * .26}" text-anchor="middle" font-size="${r * .58}" font-weight="700" font-family="var(--serif)">〒</text></g>
    <path id="bring" d="M${cx} ${cy}m${-r * .74} 0a${r * .74} ${r * .74} 0 1 1 ${r * 1.48} 0a${r * .74} ${r * .74} 0 1 1 ${-r * 1.48} 0" fill="none"/>`;
}
const leafBranch = () => `<path d="M-10 34Q60 22 134 62" fill="none" stroke="var(--forest)" stroke-width="2" opacity=".7" stroke-linecap="round"/>
  <g><use href="#leaf" x="20" y="6" width="32" height="32" transform="rotate(-70 36 22)"/><use href="#leaf" x="50" y="38" width="32" height="32" transform="rotate(35 66 54)"/><use href="#leaf" x="66" y="8" width="28" height="28" transform="rotate(-25 80 22)"/><use href="#leaf" x="98" y="52" width="30" height="30" transform="rotate(60 113 67)"/><use href="#leaf" x="92" y="22" width="26" height="26" transform="rotate(-50 105 35)"/></g>`;
const defsArt = `<defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
  <pattern id="bwin" width="11" height="13" patternUnits="userSpaceOnUse"><rect x="3.5" y="4" width="3.4" height="4.6" fill="#F7F4EA" opacity=".34"/></pattern></defs>`;
const birds = (x: number, y: number) => `<g fill="none" stroke="var(--forest)" stroke-width="1.6" stroke-linecap="round" opacity=".6"><path d="M${x} ${y}q7-8 14 0q7-8 14 0"/><path d="M${x + 34} ${y + 28}q5-6 10 0q5-6 10 0"/><path d="M${x - 32} ${y + 36}q4-5 8 0q4-5 8 0"/></g>`;
const hills = () => `<path d="M0 238Q300 214 620 238T1200 230V280H0Z" fill="var(--hill1)"/><path d="M0 264Q400 242 800 264T1200 258V280H0Z" fill="var(--forest)"/>`;

/** City skyline with Mt Fuji, Tokyo Tower and Skytree (country, region and most area pages). `seed` varies the buildings. */
export function panorama(seed = 0) {
  const B = 232, far = blocks(3 + seed, 0, 1210, B, 34, 92, 24, 44, []), near = blocks(8 + seed, 0, 1210, B, 22, 64, 26, 48, [[566, 636], [738, 782]]);
  return `<svg viewBox="0 0 1200 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defsArt}
    <rect width="1200" height="280" fill="url(#bsky)"/>
    <circle cx="910" cy="96" r="74" fill="none" stroke="var(--red)" stroke-width="1.2" opacity=".18"/><circle cx="910" cy="96" r="50" fill="var(--red)" opacity=".86"/>
    ${birds(230, 70)}
    <path d="M110 238 L330 82Q366 52 404 50Q442 52 478 82L700 238Z" fill="var(--fuji)"/>
    <path d="M330 82Q366 52 404 50Q442 52 478 82L458 92 441 80 424 98 406 82 388 99 370 82 350 94Z" fill="var(--snow)"/>
    <g fill="var(--snow)" opacity=".62"><rect x="190" y="150" width="170" height="8" rx="4"/><rect x="470" y="176" width="150" height="8" rx="4"/><rect x="40" y="188" width="130" height="8" rx="4"/><rect x="980" y="150" width="170" height="8" rx="4"/></g>
    ${rects(far, "var(--far)", .85)}${skytree(760, B, 205)}${tower(600, B, 150, 26)}${rects(near, "var(--bld)")}${rects(near, "url(#bwin)")}
    ${hills()}${postbox(170, 250, .62)}${seal(1085, 96, 36)}${leafBranch()}</svg>`;
}

/** 淺草（台東區）: Kaminarimon lantern, five-storey pagoda, Skytree and cherry blossom. */
export function asakusa() {
  const B = 232, far = blocks(5, 0, 1210, B, 30, 80, 24, 44, []), near = blocks(12, 0, 1210, B, 20, 54, 26, 46, [[300, 640], [660, 730], [812, 868]]);
  const r = rng(21), blossoms = (cx: number, cy: number, n: number, sp: number) => Array.from({ length: n }, () =>
    `<circle cx="${(cx + (r() - .5) * sp * 2).toFixed(1)}" cy="${(cy + (r() - .5) * sp).toFixed(1)}" r="${(5 + r() * 6).toFixed(1)}" fill="var(--blossom)" opacity="${(.75 + r() * .25).toFixed(2)}"/>`).join("");
  let pagoda = "";
  const cx = 690;
  for (let i = 0; i < 5; i++) {
    const yb = B - i * 30, wb = 56 - i * 7;
    pagoda += `<rect x="${cx - wb / 2}" y="${yb - 20}" width="${wb}" height="20" fill="var(--tower)"/><path d="M${cx - wb / 2 - 15} ${yb - 20}L${cx - wb / 2 + 2} ${yb - 34}H${cx + wb / 2 - 2}L${cx + wb / 2 + 15} ${yb - 20}Z" fill="var(--bld)"/>`;
  }
  pagoda += `<rect x="${cx - 1.4}" y="${B - 184}" width="2.8" height="32" fill="var(--bld)"/><circle cx="${cx}" cy="${B - 172}" r="3.4" fill="none" stroke="var(--bld)" stroke-width="1.6"/><rect x="${cx - 44}" y="${B - 2}" width="88" height="8" fill="var(--far)"/>`;
  const gate = `<g>
    <path d="M358 108Q380 86 410 80H530Q560 86 582 108Q470 96 358 108Z" fill="var(--bld)"/><rect x="408" y="108" width="124" height="30" fill="var(--tower)"/><g fill="#2A1512" opacity=".55"><rect x="428" y="114" width="5" height="20"/><rect x="468" y="114" width="5" height="20"/><rect x="508" y="114" width="5" height="20"/></g>
    <path d="M326 150Q362 128 408 122H532Q578 128 614 150Q470 136 326 150Z" fill="var(--bld)"/>
    <rect x="358" y="148" width="22" height="86" fill="var(--tower)"/><rect x="560" y="148" width="22" height="86" fill="var(--tower)"/><rect x="418" y="148" width="12" height="86" fill="var(--tower)" opacity=".9"/><rect x="510" y="148" width="12" height="86" fill="var(--tower)" opacity=".9"/>
    <rect x="352" y="148" width="236" height="9" fill="var(--bld)"/><rect x="326" y="232" width="288" height="7" fill="var(--far)"/>
    <line x1="470" y1="157" x2="470" y2="166" stroke="#2A1512" stroke-width="2"/>
    <rect x="450" y="164" width="40" height="7" rx="2" fill="#2A1512"/><ellipse cx="470" cy="198" rx="31" ry="31" fill="var(--red)"/><path d="M441 190Q470 198 499 190M439 206Q470 214 501 206" stroke="#2A1512" stroke-width="1.4" fill="none" opacity=".5"/>
    <rect x="450" y="226" width="40" height="7" rx="2" fill="#2A1512"/>
    <text x="470" y="194" text-anchor="middle" font-size="14" font-weight="700" fill="#F7F4EA" font-family="var(--serif)">雷</text><text x="470" y="211" text-anchor="middle" font-size="14" font-weight="700" fill="#F7F4EA" font-family="var(--serif)">門</text></g>`;
  return `<svg viewBox="0 0 1200 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defsArt}
    <rect width="1200" height="280" fill="url(#bsky)"/>
    <circle cx="260" cy="92" r="70" fill="none" stroke="var(--red)" stroke-width="1.2" opacity=".18"/><circle cx="260" cy="92" r="46" fill="var(--red)" opacity=".86"/>
    ${birds(130, 60)}
    <g fill="var(--snow)" opacity=".62"><rect x="620" y="82" width="150" height="8" rx="4"/><rect x="110" y="168" width="150" height="8" rx="4"/><rect x="940" y="126" width="170" height="8" rx="4"/></g>
    ${rects(far, "var(--far)", .85)}${skytree(850, B, 215)}${rects(near, "var(--bld)")}${rects(near, "url(#bwin)")}${pagoda}${gate}
    ${hills()}
    <path d="M1210 18Q1130 34 1050 78" fill="none" stroke="var(--forest)" stroke-width="2.4" opacity=".7" stroke-linecap="round"/>${blossoms(1100, 56, 16, 60)}
    <path d="M-10 118Q40 104 100 120" fill="none" stroke="var(--forest)" stroke-width="2" opacity=".6" stroke-linecap="round"/>${blossoms(48, 110, 9, 36)}
    ${seal(1110, 190, 34)}${postbox(180, 250, .6)}</svg>`;
}

/** Banner for an area page: special art where we have it, otherwise the skyline with buildings varied by area. */
export function areaBanner(slug: string, index: number) {
  return slug === "taito" ? asakusa() : panorama(index % 7);
}

/** Small landscape for a country card (Mt Fuji for Japan). */
export const countryArt = (id: string) => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient></defs>
  <rect width="400" height="160" fill="url(#${id})"/>
  <circle cx="300" cy="62" r="30" fill="var(--red)" opacity=".86"/>
  <path d="M-20 160 92 78Q118 52 142 50Q166 52 192 78L320 160Z" fill="var(--fuji)"/>
  <path d="M92 78Q118 52 142 50Q166 52 192 78L176 86 164 77 150 90 136 78 122 89 110 80Z" fill="var(--snow)"/>
  <path d="M0 126Q100 104 200 128T400 118V160H0Z" fill="var(--hill1)"/>
  <path d="M0 148Q120 128 250 148T400 140V160H0Z" fill="var(--forest)"/>
  <g fill="var(--snow)" opacity=".6"><rect x="30" y="98" width="86" height="6" rx="3"/><rect x="220" y="96" width="90" height="6" rx="3"/></g></svg>`;
