# fukeiin-map

東京風景印地圖（GitHub Pages：https://simpleouo.github.io/fukeiin-map/）。使用者以繁體中文溝通。

## 使用者請你「更新風景印資料」時

1. 先 `git pull`，取得 GitHub Actions 可能已上傳的新資料
2. 修改 `update-request.md`：在最上面加一行「YYYY-MM-DD 請求更新：〈原因〉」，然後 commit 並 push 到 main
3. push 會觸發 `.github/workflows/update-data.yml`，約 15 分鐘完成，有變動才會上傳新資料
4. 告訴使用者到 Actions 分頁看執行結果（Summary 會列出新增或廢止的風景印）

如果工作流程無法執行，可以改在本機執行 README「在自己的電腦上更新」的三行指令，再上傳 `data/tokyo.json` 和 `raw/geocode_cache.json`。需要能連到 `www.post.japanpost.jp` 和 `msearch.gsi.go.jp`。

## 結構

- `index.html`：整個網頁（MapLibre 放在 `vendor/`，地圖圖資來自 OpenFreeMap）
- `data/tokyo.json`：郵局與風景印資料，由 `scripts/build_data.py` 產生，不要手動編輯
- `docs/製作過程.md`：規劃與製作紀錄，有重大改動時要一起更新
- 收集紀錄存在使用者瀏覽器的 localStorage（`fukeiin.collected.v1`，以風景印 id 為 key），改資料格式時要保持相容
