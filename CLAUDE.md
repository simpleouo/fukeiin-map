# fukeiin-map

東京風景印地圖（GitHub Pages：https://simpleouo.github.io/fukeiin-map/）。使用者以繁體中文溝通。

## 使用者請你「更新風景印資料」時

1. 先 `git pull`，取得 GitHub Actions 可能已上傳的新資料
2. 修改 `update-request.md`：在最上面加一行「YYYY-MM-DD 請求更新：〈原因〉」，然後 commit 並 push 到 main
3. push 會觸發 `.github/workflows/update-data.yml`，約 15 分鐘完成，有變動才會上傳新資料；完成後「部署網站」會自動重新發布
4. 告訴使用者到 Actions 分頁看執行結果（Summary 會列出新增或廢止的風景印）

如果工作流程無法執行，可以改在本機執行 README「在自己的電腦上更新」的三行指令，再上傳 `data/tokyo.json` 和 `raw/geocode_cache.json`。需要能連到 `www.post.japanpost.jp` 和 `msearch.gsi.go.jp`。

## 結構

- `index.html`：舊版一頁式地圖，部署時放在 `/fukeiin-map/old/`（MapLibre 放在 `vendor/`，地圖圖資來自 OpenFreeMap）
- `site/`：目前上線的網站（Astro）。`.github/workflows/deploy-pages.yml` 在 push 到 main 或資料更新後建置並發布到 GitHub Pages（網站在 `/fukeiin-map/` 子資料夾，站內連結都要經過 `site/src/data/regions.ts` 的 `paths`／`mapLink`／`withBase`）。內容頁在 `site/src/pages/`，地圖在 `site/public/map/index.html`（奶茶色版 `index_sty1.html` 加上網址參數、顏色調淡；**修改地圖功能時兩份都要改**）。內容頁設計來自 `home.html`、`region.html`、`area.html` 樣板，樣式在 `site/src/styles/site.css`。規劃見 `docs/頁面規劃.md`
- `data/index.json`：有資料的國家和地區清單，由 `scripts/build_index.py` 產生
- `data/tokyo.json`：郵局與風景印資料，由 `scripts/build_data.py` 產生，不要手動編輯
- `docs/製作過程.md`：規劃與製作紀錄，有重大改動時要一起更新
- 收集紀錄存在使用者瀏覽器的 localStorage（`fukeiin.collected.v1`，以風景印 id 為 key），改資料格式時要保持相容

## 修改時注意

開始前先讀 `docs/製作過程.md` 第 11 節「開發時要注意的地方」，重點：

- 地圖上切換圓點／圖示用 paint 透明度，不要用圖層 minzoom/maxzoom；`icon-size` 不要隨縮放改變
- 選中標示這類要立刻出現的東西用 Marker，不用地圖圖層
- 收集紀錄以風景印 id 為 key，不能改
- 每次修改後，在第 10 節「更新紀錄」加一行，第 11 節補上新踩到的坑
