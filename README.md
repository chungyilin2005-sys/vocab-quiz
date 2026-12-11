# 學測英文單字練習

整理自 106–115 學年度學測與指考英文試題的高頻單字與片語練習網站。純 HTML 網頁，不依賴任何外部套件，放上 GitHub Pages 即可使用。

## 檔案結構

```
index.html             首頁（含每日目標、打卡日曆、學習週報、備份／還原）
vocab-quiz.html        單字／片語測驗
grammar-practice.html  綜合測驗歷屆題庫（練習模式、測驗模式）
grammar-exam.html      文法專題測驗（50 題原創考卷）
manifest.webmanifest   安裝到手機主畫面的設定（App 名稱、圖示）
pwa.js、sw.js          離線功能（沒網路也能練習）
icon-192.png、icon-512.png、icon-maskable-512.png  主畫面圖示
data/
  A.json               A 級必背 244 字
  B.json               B 級重要 1032 字
  C.json               C 級補強 807 字（歷屆未考過，例句為自編）
  P.json               高頻片語 130 個
  G.json               綜合測驗歷屆題庫 185 題
audio/
  A/ B/ C/ P/          單字與片語的發音音檔（Kokoro 女聲，由 tools/make_audio.py 產生）
tools/
  csv-to-json.html     Excel 母檔轉 JSON 工具
  check.html           題庫檢查工具
  make_audio.py        產生發音音檔（在自己電腦上執行，不是網頁的一部分）
  build-sw.mjs         更新離線功能的檔案清單（在自己電腦上執行）
AGENTS.md              給 AI agent 的專案說明（修改程式前請 agent 先讀）
CLAUDE.md              指向 AGENTS.md，供 Claude Code 自動讀取
.nojekyll              讓 GitHub Pages 直接提供檔案，不經 Jekyll 處理
```

## 上傳到 GitHub Pages

1. 在 GitHub 建立一個新的儲存庫（Repository），設為 Public。
2. 進入儲存庫，按「Add file」→「Upload files」，把本資料夾內的所有檔案和資料夾拖進去，按「Commit changes」。
3. 到「Settings」→「Pages」，在「Branch」選擇 `main`、資料夾選 `/ (root)`，按「Save」。
4. 等一兩分鐘後，頁面上方會出現網址，格式為 `https://帳號名稱.github.io/儲存庫名稱/`。

注意：`.nojekyll` 是隱藏檔，部分電腦的檔案總管預設看不到。如果上傳時漏掉也沒關係，網站仍可正常運作。

## 網址用法

- `index.html`：首頁
- `vocab-quiz.html?set=A`、`?set=B`、`?set=C`、`?set=P`：直接開啟 A 級、B 級、C 級、片語題庫
- `vocab-quiz.html?set=demo`：內建的範例題庫
- `grammar-practice.html`：綜合測驗歷屆題庫
- `grammar-exam.html`：文法專題測驗

直接在電腦上雙擊開啟 HTML 時，瀏覽器的安全限制不允許讀取 `data/` 裡的檔案，只能用測驗頁的「上傳 JSON 題庫」測試。放上 GitHub Pages 後就沒有這個限制。

## 安裝到手機、離線使用

- **Android（Chrome）**：開啟網站，按右上角選單 →「安裝應用程式」或「加到主畫面」。
- **iPhone（Safari）**：按分享按鈕 →「加入主畫面」。注意 iPhone 上主畫面的 App 和 Safari 的練習紀錄是分開的，要用首頁的「備份／還原紀錄」搬過去。
- 第一次開啟後，四個頁面和所有題庫都會存在手機上，沒網路也能練習。
- 發音音檔是「聽過的字才存」。沒網路時，沒聽過的字會改用手機內建的語音。
- 有網路時一律先抓網站上的最新版，所以更新網站後學生重新整理就會看到新版。

改了網站檔案之後，如果是在自己電腦上用 Claude 或 git 上傳，請先執行一次（會更新 `sw.js` 裡的檔案清單）：

```
node tools/build-sw.mjs
```

從 GitHub 網頁直接上傳新的頁面或題庫也可以，學生一樣會拿到新版。唯一的例外是**重做了發音音檔**：這時一定要執行上面的指令再上傳 `sw.js`，不然聽過那個字的學生會繼續聽到手機裡存的舊音檔。

## 更新題庫

題庫的原始資料是 Excel 母檔（不放在網站上）：

1. 在母檔修改藍字欄（中文、誘答、易混字、補充說明、例句、例句中譯），黑字的解析、出處和檢查欄會自動更新。
2. 「檢查」欄若出現紅字，先修正再繼續。
3. 另存成「CSV UTF-8（逗號分隔）」。
4. 開啟 `tools/csv-to-json.html`，拖入 CSV，確認沒有警告後下載 JSON，檔名改成對應的 `A.json`、`B.json`、`C.json`、`P.json` 或 `G.json`（綜合測驗母檔會自動預設為 G.json）。
5. 在 GitHub 上傳新檔，取代 `data/` 裡的舊檔。
6. 開啟網站上的 `tools/check.html`，按「檢查網站上的五份題庫」，確認沒有錯誤。
7. 如果新增了單字或片語，或改了英文拼字，要補做發音音檔（見下一節）。沒補也不會壞，那個字會改用裝置的語音。

## 發音音檔

單字頁的發音優先播放 `audio/` 裡預錄的音檔，所有學生聽到的都是同一個聲音。找不到音檔、或直接在電腦上雙擊開啟 HTML 時，改用瀏覽器內建的語音。

補做音檔（需要「開口說」專案裡裝好的 Kokoro 環境和 ffmpeg），在本資料夾執行：

```
C:/cowork/kaikou-project/.tts/venv/Scripts/python.exe tools/make_audio.py
```

只會補做還沒有的音檔。改了某個字的拼字時，舊的音檔要手動刪掉；要重做特定的字，加上 `--only conduct,permit`。

名詞和動詞念法不同的字（例如 conduct、permit、import），依「中文（正解）的第一個字義」決定念法，設定在 `tools/make_audio.py` 的 `HETERONYMS`。新增這類字時要記得加進去。

## 題庫欄位

| 欄位 | 必填 | 說明 |
|---|---|---|
| word | 是 | 題目單字或片語，可用 `**粗體**` 標出重點字 |
| correctAnswer | 是 | 正確的中文意思 |
| options | 否 | 選項陣列，須包含正解；省略或不足 4 個時，自動從其他題目的中文補齊 |
| pos | 否 | 詞性或片語類別；自動補選項時會優先找同詞性 |
| level | 否 | 參考詞彙表級數 |
| explanation | 否 | 解析，可用 `**粗體**` 和換行 |
| example | 否 | 例句，可用 `**粗體**` 標出目標字 |
| exampleZh | 否 | 例句中譯，可用 `**粗體**` 標出目標字對應的中文 |
| source | 否 | 出處 |

## 錯題本

錯題本和練習紀錄存在各自裝置的瀏覽器裡（localStorage），不會上傳到任何地方。換手機、換瀏覽器或清除瀏覽資料後會重新開始，請先在首頁按「備份／還原紀錄」下載備份檔，到新裝置的首頁再還原。備份檔一次包含練習紀錄、姓名、各題庫的錯題本與掌握進度；還原是合併，不會刪除新裝置上已有的紀錄。

單字測驗錯題本頁面的「匯出 JSON」匯出的是該題庫錯題的題目清單（可當成題庫用「上傳 JSON 題庫」練習），不含答對次數等紀錄，也不能用首頁的還原功能讀回；換裝置時請用首頁的備份。

## 資料來源

題目內容整理自大學入學考試中心公布之歷屆學測與指考英文試題，僅供學習使用。

## 字型

例句與英文選項使用 Atkinson Hyperlegible（Braille Institute of America 設計，SIL Open Font License 1.1），已內嵌在 `vocab-quiz.html` 中，不需要連外網下載。這套字型專為辨識度設計，I／l／1、rn／m 等容易混淆的字母外形差異明顯。
