# 風景印地圖・東京

在地圖上查看東京哪些郵局有風景印，並記錄自己收集了哪些。手機優先設計，電腦也能使用。

## 功能

- 地圖顯示東京都所有有風景印的郵局（紅點：未收集／綠點：已收集／橘圈：即將廢止或新圖案）
- 📍 定位，以及依距離排序的「附近清單」
- 每款風景印可分別標記「已收集」並記錄日期
- 依狀態、地區篩選，搜尋郵局名或地名
- Google Maps 導航、查營業時間
- 收集紀錄存在瀏覽器裡，可匯出／匯入備份檔

完整的規劃與製作紀錄見 [docs/製作過程.md](docs/製作過程.md)，新網站的頁面規劃見 [docs/頁面規劃.md](docs/頁面規劃.md)。

## 資料來源

- 風景印資料：[日本郵便「風景印」](https://www.post.japanpost.jp/enjoy/culture/stamp/fuke/)
- 地址轉座標：國土地理院 地址搜尋 API
- 地圖：[OpenFreeMap](https://openfreemap.org/)（© OpenMapTiles，資料來自 © OpenStreetMap contributors）
- 地圖程式庫：[MapLibre GL JS](https://maplibre.org/)（BSD-3-Clause，見 `vendor/LICENSE.txt`）

風景印會新增或廢止，實際狀況請以日本郵便官網為準。

本網站為個人製作，與日本郵便株式會社無關，也不是官方網站。網站只整理郵局名稱、地址、日期等事實資料，圖案和說明請到官網查看。

## 更新資料

**在 GitHub 上更新**：Actions 分頁 → 「更新風景印資料」→ **Run workflow**。約 15 分鐘後完成，有變動才會上傳新資料。也可以請 Claude 修改 `update-request.md` 來啟動。詳見 [docs/製作過程.md](docs/製作過程.md) 第 7 節。

**在自己的電腦上更新**：

```bash
python3 scripts/fetch_list.py raw/tokyo_list.json
python3 scripts/fetch_detail.py raw/tokyo_list.json raw/tokyo_detail.json   # 約 15 分鐘，每頁間隔 1 秒
python3 scripts/build_data.py raw/tokyo_detail.json data/tokyo.json
```

最後再執行 `python3 scripts/build_index.py`，更新地區清單 `data/index.json`。

需要能連到 `www.post.japanpost.jp` 和 `msearch.gsi.go.jp`。`raw/geocode_cache.json` 是座標的快取，可以加快更新速度。

## 網站

網址：<https://simpleouo.github.io/fukeiin-map/>（舊版一頁式地圖在 <https://simpleouo.github.io/fukeiin-map/old/>）

`site/` 是用 [Astro](https://astro.build/) 做的網站：首頁 → 國家 → 地區 → 區市町村列表 → 地圖。push 到 main、或資料更新完成後，GitHub Actions 的「部署網站」會自動建置並發布到 GitHub Pages（Settings → Pages → Source 要選 **GitHub Actions**）。之後可能改放 Cloudflare Workers。

在自己的電腦上預覽（需要 Node.js 22.23.4 以上）：

```bash
cd site
npm install
npm run dev
```

開啟 http://localhost:4321/zh/ 。正式建置用 `npm run build`，產生的網站在 `site/dist/`。
