# fukeiin-map

風景印地圖（GitHub Pages：https://simpleouo.github.io/fukeiin-map/）。使用者以繁體中文溝通。

## 使用者請你「更新風景印資料」時

1. 先 `git pull`
2. 在 `update-request.md` 最上面加一行「YYYY-MM-DD 請求更新：〈原因〉」，commit 並 push 到 main
3. 觸發 `.github/workflows/update-data.yml`（約 15～20 分鐘，有變動才上傳），完成後「部署網站」自動重新發布
4. 用 `gh run list` / `gh run view` 看結果，或請使用者到 Actions 分頁看 Summary（新增或廢止的風景印）

工作流程不能用時，改在本機執行 README「在自己的電腦上更新」的指令，再上傳 `data/` 和 `raw/geocode_cache.json`（需要能連到 `www.post.japanpost.jp`、`msearch.gsi.go.jp`）。

## 結構

- `site/`：上線的網站（Astro）。內容頁 `site/src/pages/`，樣式 `site/src/styles/site.css`，地圖 `site/public/map/index.html`。`.github/workflows/deploy-pages.yml` 在 push 到 main 或資料更新後建置並發布
- `data/tokyo.json`、`data/index.json`：由 `scripts/build_data.py`、`scripts/build_index.py` 產生，不要手動編輯
- `index.html`、`index_sty1.html`、`home.html`、`region.html`、`area.html`：舊地圖和設計樣板，只當參考，不發布
- `docs/製作過程.md`：決定、更新紀錄、踩過的坑；`docs/頁面規劃.md`：網址、廣告、多語系規則和之後要做的事

## 修改時注意

開始前先讀 `docs/製作過程.md` 第 6 節「開發時要注意的地方」，重點：

- 地圖上切換圓點／圖示用 paint 透明度，不要用圖層 minzoom/maxzoom；`icon-size` 不要隨縮放改變
- 選中標示這類要立刻出現的東西用 Marker，不用地圖圖層
- 收集紀錄存在 localStorage `fukeiin.collected.v1`，以風景印 id 為 key，不能改
- 網站在 `/fukeiin-map/` 子資料夾，站內連結用 `site/src/data/regions.ts` 的 `paths`／`mapLink`／`withBase`
- 有重大修改時，在第 5 節「更新紀錄」加一行（簡短），第 6 節補上新踩到的坑；已解決或用不到的內容直接刪掉，保持文件精簡
