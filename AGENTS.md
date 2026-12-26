# AGENTS.md｜學測英文單字練習

給接手修改本專案的 AI agent 閱讀。動手前請讀完「不可破壞的設計決策」和「修改後的檢查」兩節。

## 1. 專案概要

- 用途：給台灣高中生練習學測英文高頻單字與片語的測驗網站，部署在 GitHub Pages。
- 儲存庫：`chungyilin2005-sys/vocab-quiz`，網址 `https://chungyilin2005-sys.github.io/vocab-quiz/`
- 題庫來源：106–115 學年度學測、105–110 指考英文試題（含 109 指考補考）。C 級是例外：收的是參考詞彙表 Level 4–5 中這 16 份試卷都沒出現過的字，屬「預測補強」，例句全部自編。
- 維護者：Billy，非專業工程師。說明請用**繁體中文、台灣用語**（例如「資料夾」「軟體」「講稿」），並交代前因後果，不要只給條列結論。

## 2. 檔案結構

```
index.html             首頁，分「單字與片語」「文法」兩區；上方是每日目標、連續天數、打卡日曆、學習週報與備份
icon-192.png           加到手機主畫面時的捷徑圖示（各頁共用）
icon-512.png、icon-maskable-512.png  PWA 用的大圖示（maskable 給 Android 裁成圓形，內容縮在中間 80%）
manifest.webmanifest   PWA 設定（App 名稱、圖示、全螢幕），見 5-7
pwa.js                 四個頁面共用，註冊 sw.js
sw.js                  離線快取（Service Worker），檔案清單由 tools/build-sw.mjs 產生
vocab-quiz.html        單字／片語測驗（單一檔案，含 CSS、JS、內嵌字型）
grammar-practice.html  綜合測驗歷屆題庫：練習模式＋測驗模式
grammar-exam.html      文法專題測驗：50 題原創考卷（另一個對話製作後搬入）
data/A.json            A 級必背 244 字
data/B.json            B 級重要 1032 字
data/C.json            C 級補強 807 字（歷屆未考過的 L4–5 字 806 個＋人工補充 1 個，自編例句）
data/P.json            高頻片語 130 個
data/G.json            綜合測驗歷屆題庫 185 題
audio/A|B|C|P/*.mp3    單字與片語發音（Kokoro af_heart），見 5-6
tools/csv-to-json.html Excel 母檔（另存 CSV）轉 JSON，五份母檔都適用
tools/check.html       題庫檢查工具
tools/make_audio.py    產生 audio/ 的音檔（開發用，在本機執行）
tools/build-sw.mjs     產生 sw.js 的快取清單與版本號（開發用，在本機執行）
README.md              給人看的使用與上傳說明
AGENTS.md              本檔
CLAUDE.md              只指向本檔
.nojekyll              讓 GitHub Pages 不經 Jekyll 處理
```

Excel 母檔（`A級題庫_母檔.xlsx`、`B級題庫_母檔.xlsx`、`C級題庫_母檔.xlsx`、`片語題庫_母檔.xlsx`、`綜合測驗題庫_母檔.xlsx`）**不在本儲存庫裡**，放在私人儲存庫 `chungyilin2005-sys/gsat-source` 的 `2_題庫母檔/`（通常 clone 在 `C:\cowork\gsat-source`；參考資料與建檔工具也在那裡，說明見它的 `AGENTS.md`）。2026-10-29 起以該儲存庫為準；`C:\學測英文單字練習_備份` 只是舊存檔，不要再改。

## 3. 資料流與唯一來源

```
Excel 母檔 →（另存 CSV UTF-8）→ tools/csv-to-json.html → data/*.json → vocab-quiz.html
```

- **母檔是唯一來源。** 直接改 JSON 的修改，下次從母檔轉檔時會被覆蓋。改題目內容時，應該改母檔，或在改 JSON 的同時告知 Billy 要同步改母檔。
- 母檔「題庫」工作表欄位：A 排名、B 單字、C 詞性（片語母檔放類別）、D 級別、E 中文（正解）、F/H/J 誘答1–3（中文）、G/I/K 易混字1–3（對應英文）、L 同字族、M 補充說明、N/O/P 場次、Q 例句、R 例句中譯、S 解析（公式）、T 出處（公式）、U 檢查（公式）、V 資料備註。
- 藍字欄可改，黑字欄（S、T、U）是公式，由藍字欄組成。解析公式會產生「易混字：G（F）、I（H）、K（J）。」的固定格式，片語母檔是「易混片語：」。
- 轉檔工具依**欄位標題名稱**對應，不依欄位順序：單字→word（沒有 `**` 會自動整個包起來）、中文（正解）→correctAnswer、誘答1–3→options（自動把正解放第一個）、詞性→pos、級別→level、解析→explanation、例句→example、例句中譯→exampleZh、出處→source。改母檔標題會讓轉檔失效。

- C 級母檔欄位與 A、B 級相同，只有 N、O 欄改為「一般使用頻率(Zipf)」「建議優先度」（因為沒有考試場次），出處公式產生「歷屆學測、指考未考過；參考詞彙表 Level X；建議優先度：高／中／低」；級別欄空白時改為「參考詞彙表外（人工補充）」。第 807 個 geopolitical 是 Billy 指定補充的詞彙表外單字，級別與使用頻率留空。之後要再補字，直接在母檔最後加列、級別留空即可。排名依 Zipf 一般使用頻率，不是考試頻率。產生程式與逐字內容在備份資料夾 `4_建檔工具/C級補強/`（`build_c.py`、`c01.txt`–`c07.txt`），後續修改仍以母檔為準。

- 綜合測驗母檔「題庫」工作表欄位：A 編號、B 考試、C 年度（字串，如 `115`、`109補考`）、D 題號、E 題型、F 考點說明、G 前文、H 題目句（含一個 `____`）、I 後文、J–M 選項A–D、N 正解（A–D）、O 正解內容（公式）、P 題目句中譯、Q 檢查（公式）、R 資料備註。轉檔工具看到「題目句」欄就切換成綜合測驗模式；題型清單、轉承語分組等設定不在母檔欄位裡，會從網站上現有的 `data/G.json` 沿用（本機開啟時會要求選擇舊的 G.json）。

## 4. JSON 格式約定

每題是一個物件：

| 欄位 | 規則 |
|---|---|
| word | 必填。用 `**…**` 包住要標紅的部分，通常整個字都包住 |
| correctAnswer | 必填。正解中文，多個字義用全形「；」分隔 |
| options | 4 個，**必須包含正解**，不可重複；誘答字義不可與正解任何一個字義重疊 |
| pos、level | 詞性、參考詞彙表級數；片語的 pos 是類別，沒有 level |
| explanation | 必須含「易混字：英文（中文）、英文（中文）、英文（中文）。」，片語用「易混片語：」。三個中文必須與三個誘答**一字不差** |
| example | 例句，結尾一定是全形括號出處，例如「（學測115·閱讀測驗）」。目標字用 `**` 標紅 |
| exampleZh | 例句中譯，目標字對應的中文用 `**` 標紅 |
| source | 出題場次統計 |

`**` 有兩種必須遵守的用法：

- 一般例句：英文標目標字，中譯標對應中文。框架結構可以標兩段，例如「**為了**你的健康**著想**」對應 for the sake of。
- **自編例句**（C 級全部，加上 B 級 considerate、dare、subjective、foundation 4 字）：出處括號一律是「（自編例句）」，用來和歷屆原文例句區分。不要改成看起來像歷屆出處的標註。
- **「本字為選項之一」的例句**：這種句子是該題補上正解後的完整句，句中沒有目標字，英文和中譯都**不標紅**。出處括號會寫明「本字為選項之一，第N題正解為 X」。不要幫它補上標紅。

字義相同的英文句子出現在不同字底下時，中譯措辭可能略有不同，這是為了標出各自的目標字（例如「豪華住宅」與「豪宅」），屬刻意設計，不需要統一。

### G.json（綜合測驗）

物件而非陣列：`title`、`scope`、`notIncluded`（混合題字形變化未收錄的說明）、`types`（7 個題型，順序即顯示順序）、`grammarTypes`（文法題的 4 類，練習模式預設勾選）、`transitions`（`groups`：轉承語分組，`tip`）、`items`。

每題：`id`（`考試年度-題號`，如 `學測115-17`，錯題本以它為索引，不可更動）、`exam`、`year`、`q`、`type`、`point`（考點說明）、`prev`／`next`（前一句、後一句，其中其他題的空格已填入正解）、`sentence`（剛好一個 `____`）、`options`（4 個，維持原卷 A–D 順序，不洗牌）、`answer`（0–3）、`source`、`zh`（題目句中譯，可省略）。

題型：動詞形式、連接詞／轉承語、關係詞／代名詞、介系詞搭配（以上 4 類為文法題）、句意判斷、片語、單字詞彙。原表有 19 題文法題被歸為單字詞彙，已重新分類，母檔資料備註有記錄。

## 5. vocab-quiz.html 架構

- 純 HTML＋原生 JavaScript，沒有任何框架、建置步驟或外部 CDN。
- 全域狀態物件 `S`；畫面由 `renderHome`、`renderSetup`、`showQuestion`、`renderResult`、`renderBook`、`renderError` 以 innerHTML 產生；點擊事件用 `data-act` 屬性集中在一個 document 監聽器處理。
- 題庫清單在 `BANKS` 常數；網址參數 `?set=A|B|C|P|demo` 直接載入，`?src=` 可讀同網站其他 JSON。
- `normalize()` 驗證並清理題庫；`buildOptions()` 洗牌選項，缺選項時用 `pickDistractors()` 從同題庫補（優先同詞性、排除字義重疊）。
- `confusableMap()` 從 explanation 的易混字清單還原「中文選項→英文」，`addOptionLinks()` 在**作答後**於每個選項右側加劍橋字典連結。
- `dictURL()`、`phraseSlug()`、`wordHTML()`、`exampleHTML()` 負責字典連結；例句中粗體的目標字會連到原形詞條。
- 錯題本：`recordResult()`，連續答對 `STREAK_TO_CLEAR`（3）次移出。
- localStorage 鍵：`vq:prefs`（題型、題數、中譯顯示、Claude 按鈕）、`vq:book:<題庫id>`（錯題本，以小寫單字為索引）、`vq:seen:<題庫id>`（答對過的字，見 5-4）、`study:log`（每日題數，見 5-4）、`reward:prefs`（獎勵畫面設定，見 5-5）。**改鍵名或改 word 文字，學生既有的錯題紀錄會對不上。**
- 三種題型：`en2zh` 看英文選中文、`zh2en` 看中文選英文、`listen` 聽發音選中文。
- 例句中譯預設隱藏，作答後可點「顯示中譯」或按 T；設定頁可改成自動顯示。
- 例句文法解析（2026-11）：作答後例句下方有「Gemini」「ChatGPT」兩個連結。`grammarPrompt()` 產生提示詞（去掉出處括號與 `**`，附中譯；「本字為選項之一」的例句沒有目標字，就不問該字用法）。ChatGPT 用 `https://chatgpt.com/?q=` 直接帶入；Gemini 沒有官方的帶入網址，所以按下時 `askAI()` 先把提示詞複製到剪貼簿，由學生自己貼上。複製失敗時改顯示文字框讓學生手動複製。Claude（`claude.ai/new?q=`）因為 claude.ai 只開放 18 歲以上使用，**預設不顯示**；設定頁「例句文法解析」勾選「另外顯示 Claude 按鈕」後才出現，存在 `vq:prefs` 的 `claude`，只影響那台裝置（給 Billy 自己用）。

## 5-2. grammar-practice.html 架構

- 與 vocab-quiz.html 同樣是單一檔案、原生 JavaScript、內嵌 Atkinson Hyperlegible，外觀變數一致。
- 載入 `data/G.json`，`validate()` 檢查基本格式。畫面：`renderHome`（模式切換、題型勾選、題數、各題型新制占比）、`showQuestion`／`pick`（練習）、`renderPracticeResult`、`renderTest`（測驗，一頁列出全部題目）、`renderTestResult`（各題型答對率、建議加強的題型、逐題檢討）。
- 測驗模式：10 題 15 分鐘或 20 題 30 分鐘；`sampleTest()` 依學測 111–115 年各題型題數比例（最大餘數法）抽題；作答與截止時間存在 `gp:test`，重新整理可繼續，時間到自動交卷。不換算成 100 分，因為每次抽的題目不同，分數沒有可比性。
- 練習模式答錯「連接詞／轉承語」題時，用 `transitionGroup()` 找出正解所屬的轉承語分組並顯示同組用語。
- localStorage 鍵：`gp:prefs`、`gp:book`（錯題本，以題目 id 為索引）、`gp:test`（進行中的測驗）、`gp:seen`（答對過的題目，見 5-4）、`study:log`（每日題數）、`reward:prefs`（獎勵畫面設定，見 5-5）。
- 題庫可手動上傳：首頁下方與載入失敗頁都有「上傳 JSON 題庫」（隱藏的 `#file` 輸入框）。`useData()` 是網站載入與上傳共用的入口，會先跑 `validate()`（含 `types`、`grammarTypes` 檢查）。上傳的檔案只在當次頁面有效；錯題本仍以題目 id 為索引，所以上傳同一份 G.json 時紀錄可以沿用。直接開本機檔案（file://）時讀不到 data 資料夾，就靠這個功能測試。

## 5-3. grammar-exam.html

另一個對話製作的 50 題原創考卷（五大題，含字形變化與翻譯自評），題目寫死在檔案內的 `PUB` 常數，localStorage 鍵為 `gsat-grammar-test-v1`。搬入時只做了三件事：移除 Google Fonts（改用系統字型＋內嵌 Atkinson Hyperlegible）、加上回首頁連結、其餘維持原樣。修改題目請直接改 `PUB`，它沒有母檔。

## 5-4. 每日目標與學習週報（index.html）

為了讓學生持續練習而加的激勵機制（2026-11 第一階段）。

- 紀錄格式：localStorage 鍵 `study:log`，`{ "YYYY-MM-DD": { 題庫代號: [作答題數, 答對題數] } }`，日期用裝置本地時間。題庫代號是 `A`、`B`、`C`、`P`、`G`。
- 寫入：`vocab-quiz.html` 與 `grammar-practice.html` 各有一份相同的 `logAnswers()`、`goalLine()`、`DAILY_GOAL`。單字頁只記 `BANKS` 裡的正式題庫（範例、上傳、`?src=` 不記）；綜合測驗練習模式每答一題記一筆，測驗模式在交卷時只記**有作答**的題目（避免交白卷灌題數）。`grammar-exam.html` 不列入。兩頁的結果頁都會顯示今天的進度（`.goal`）。
- 首頁：`index.html` 底部的 `<script>` 負責全部顯示邏輯。每日目標 `DAILY_GOAL = 20`（三個檔案要一致）。
- 連續天數規則（`streakInfo()`，2026-11 起改為休息卡制，做法與五十音網站 `kana-quiz` 相同）：今天題數 ≥ 20 算達標；**每連續達標 7 天得 1 張休息卡，最多存 2 張**（`CARD_EVERY`、`MAX_CARDS`）。沒達標的日子，連續中而且有卡就自動用掉一張（那天連續天數不增加也不中斷），沒卡就歸零。今天還沒過完，未達標不算斷。休息卡不另外儲存，每次從 `study:log` 由第一天模擬到今天算出來，所以不需要新的 localStorage 鍵，備份檔也不用改。日曆用掉休息卡的日子顯示「休」（紅色虛線框），週報會寫本週用了幾天、還剩幾張。舊規則是「每 7 天內可休息 1 天」（`REST_GAP`），已移除；換規則時每個人的連續天數會用新規則重算一次。CSS 的 `.rest` 是首頁那段說明文字的樣式，日曆格子用 `.used`，不要混用。
- 學習週報：週一到週日，可切換本週／上週。姓名存在 `study:name`。學生截圖或按「複製文字」貼到 LINE、Classroom 交給老師。紀錄存在學生自己的瀏覽器，老師無法從網站端驗證，週報是自我報告性質。
- 備份／還原：備份檔內容為 `{ type: 'study-backup', v: 1, exported, data: { 各 localStorage 鍵: 值 } }`，包含 `study:log`、`study:name`、`vq:book:A/B/C/P`、`gp:book`。還原一律**合併**：練習紀錄同一天同一題庫取題數較多者（重複還原不會累加），錯題本同一題保留 `last` 較新者，姓名只在本機沒填時帶入。新增要備份的鍵時改 `BACKUP_KEYS`。
- 刻意不做的：積分、排行榜（會鼓勵刷簡單題，且需要後端）。

### 第二階段：掌握進度與學測倒數

- 「已掌握」＝**答對過至少一次，而且目前不在錯題本裡**。答錯回到錯題本時掌握數會減少，連續答對 3 次移出錯題本後又算回來。
- 紀錄：`vq:seen:<題庫id>`（以小寫單字為索引，和錯題本相同）、`gp:seen`（以題目 id 為索引），值都是 `{ 索引: 1 }`。只記正式題庫；綜合測驗測驗模式在交卷時記入答對的題目。上線前的作答沒有紀錄，所以所有人從 0 開始。
- 顯示：首頁每個題庫下方的進度條、`vocab-quiz.html` 設定頁、`grammar-practice.html` 首頁、學習週報的「掌握進度」。
- `index.html` 的 `TOTALS` 是各題庫總數，**題庫增減字數時要和首頁題庫名稱上的數字一起改**。練習頁則直接用載入的題目數計算。
- 學測倒數：`index.html` 的 `GSAT`（名稱與第一天日期），**每年要改一次**。116 學測為 2027/1/22–24（依新聞轉述大考中心公告）。考試日當天及之後不顯示。
- 備份的 `BACKUP_KEYS` 已包含 `vq:seen:*`、`gp:seen`，還原時取聯集。

## 5-5. 每 5 題的小獎勵與連對特效（2026-11）

Billy 的孩子反映作答不有趣，提議每 5 題放 K-pop 梗圖，因此加入。

- 程式：`vocab-quiz.html` 與 `grammar-practice.html` 各有一份**相同的** `Reward` 物件與 `.rw-*` 樣式（放在 `goalLine()` 之後、`prefers-reduced-motion` 規則之前），改一邊要同步改另一邊。
- 觸發：單字測驗與綜合測驗**練習模式**，每答完 5 題按「下一題」（或「看結果」）時跳出獎勵畫面，按「繼續」、Enter、空白鍵或 Esc 關閉後才換題。剛跳出的 0.4 秒內不接受關閉，避免按「下一題」的同一下就關掉。綜合測驗**測驗模式不顯示**（計時、模擬考試，不打斷）。
- 連對特效：連續答對 3、5、10、15……題時，在「答對了」旁顯示「連對 N 題！」。換一回練習時歸零。
- 設定：單字頁的設定頁、綜合測驗首頁（練習模式）有「每 5 題的小獎勵」：內建動畫／K-pop 動圖／我的圖片／不顯示。存在 `reward:prefs`（`{ style }`），兩頁共用，預設內建動畫。選「不顯示」時連對特效也不顯示。這是偏好設定，不在備份範圍。
- 內建動畫：彩色紙片＋隨機表情貼紙，顏色用 `--red`、`--ok`、`--focus`、`--ink`，不連網。
- K-pop 動圖：`REWARD_GIFS` 是 30 個 GIPHY 動圖編號，**全部來自 GIPHY 官方認證（藍勾勾）的韓國團體帳號、分級 G**，2026-11 由 Claude 挑選、Billy 確認。以 GIPHY 官方嵌入碼（`https://giphy.com/embed/<編號>` 的 iframe）顯示，旁邊附「via GIPHY」連結。洗牌後依序抽，30 張輪完一輪才重複。
- 連不上 GIPHY 時：先用 `Image` 載入一張小縮圖（`media.giphy.com/media/<編號>/200_s.gif`）測試，3 秒內失敗或逾時就改顯示內建動畫，並註明「連不上 GIPHY」。平常不連 GIPHY，只在跳出獎勵畫面那一刻才連。
- 換圖：只改 `REWARD_GIFS`（兩個檔案都要改）。新圖請沿用同樣標準：官方認證帳號、分級 G，不用網友上傳的梗圖（版權不清楚），也不用 GIPHY 的隨機或搜尋功能（內容無法控管）。
- 我的圖片：學生從自己的裝置選圖（`#rwFile`，可多選），存在瀏覽器的 **IndexedDB**（資料庫 `reward-images`、物件庫 `imgs`，每筆 `{ id, buf: ArrayBuffer, type, added }`），不會上傳到任何地方。用 IndexedDB 是因為 localStorage 只有約 5MB。
  - 一般照片用 canvas 縮到長邊 640px、轉成 JPEG（透明背景墊白底），一張約數十 KB。GIF **不縮圖、保留原檔**，否則會變成靜止的圖；單張上限 5MB。最多 30 張（`MINE_MAX`）。
  - 管理區（縮圖、刪除、選擇圖片）只在選了「我的圖片」時出現，由 `Reward.mount()` 在 `renderSetup()`／`renderHome()` 之後非同步填入 `#rwMine`。
  - 沒有圖片、或瀏覽器不允許 IndexedDB（例如無痕模式）時改用內建動畫。
  - **不在備份範圍**：圖片會讓備份檔太大，無法貼到 LINE。畫面上已提醒換裝置要重新選圖。網站無法過濾學生放的內容，但圖片只在學生自己的裝置上。

## 5-6. 發音音檔（2026-11）

瀏覽器內建語音的品質依裝置差異很大，所以改成預錄音檔。

- 音檔：`audio/<題庫>/<檔名>.mp3`，檔名是單字轉小寫、空白換成 `-`（`vocab-quiz.html` 的 `audioURL()` 與 `tools/make_audio.py` 的 `slug()` 要一致）。單聲道 48 kbps，前後各留 0.15 秒靜音，一個約 6–10 KB。
- 聲音固定用 Kokoro 的 `af_heart`（女聲）、速度 0.9。補做時不要換聲音，否則同一題庫會混用兩種聲音。
- 產生方式：借用「開口說」專案（`C:\cowork\kaikou-project\.tts`）已裝好的 kokoro-onnx 0.6.1 環境與模型，需要 ffmpeg，指令見 `tools/make_audio.py` 開頭說明。只補做缺少的檔案；改拼字時要刪掉舊檔。
- 播放：`speak()` 只在正式題庫（`BANKS`）而且經網頁伺服器開啟時播音檔，點到才下載；範例、上傳、`?src=` 題庫和本機 file:// 一律用裝置語音（`speakTTS()`）。音檔 404 或播放失敗也會自動改用裝置語音。發音按鈕和「聽發音」題型改看 `canSpeak()`（有音檔或有裝置語音）。
- **不要做成 base64 內嵌**：全部約 20 MB，內嵌會讓頁面變大、用不到的也要下載。（「開口說」內嵌是因為 Artifact 只能有單一檔案。）
- **名詞、動詞念法不同的字**：Kokoro 只念一個字時多半採名詞念法，所以 `HETERONYMS` 依「中文（正解）的第一個字義」以音標指定念法（例如 conduct v.、import n.、elaborate adj. -ət）。`DEFAULT_OK` 記錄已確認預設念法正確的字。新增這類字時用 `--list` 對照，再以 `--only` 重做。
- **Kokoro 自動音標念錯的字**：放在 `PHONEME_FIX`（例如 species 中間的 ʃ、exclaim 字首弱化）。Kokoro 有時會在開頭多念一小段像「ㄜ」的聲音，s 開頭的字可加進 `TRIM_TO_FRICATIVE`，產生後自動剪到第一個摩擦音。以上都經 Billy 試聽確認；試聽對照頁做在未納入版控的 `tts-samples/`。
- **手動提供的音檔**：`MANUAL_AUDIO` 裡的字（目前只有 pea，Kokoro 尾音會拖出「ㄜ」，改用 Billy 提供的 Edge TTS 檔案，聲音和其他字不同）程式一律不重做，加 `--force` 也一樣。

## 5-7. PWA 與離線（2026-12）

Billy 希望學生能把網站安裝到手機主畫面、沒網路也能練習，所以做成 PWA（作法參考同作者的 kana-quiz）。

- 四個頁面的 `<head>` 都有 `manifest.webmanifest` 連結和 `<script src="pwa.js" defer>`。新增頁面時要一起加，並把頁面加進 `tools/build-sw.mjs` 的 `ENTRIES`。
- `sw.js` 的快取策略：
  - 頁面、`pwa.js`、`data/*.json`：安裝時預先快取。平常**先連網**拿最新並更新快取，連網失敗或超過 3 秒才讀快取。這樣設計是因為 Billy 常從 GitHub 網頁直接上傳檔案（不會跑 build-sw），先讀快取的話學生會一直看到舊版。
  - 圖示、manifest：先讀快取。
  - 音檔：Billy 選擇「點過才存」（不預先下載 17 MB，省學生流量）。沒存過又離線時請求失敗，`speak()` 原本的 fallback 會改用裝置語音。`<audio>` 會送 Range 請求，`sw.js` 改用不帶 Range 的請求下載完整檔案再存（206 回應不能放進快取）。
  - 外部網址（GIPHY、`?src=` 題庫）和 `tools/` 頁面不經過快取。
- **改了頁面、題庫、圖示或音檔之後要跑 `node tools/build-sw.mjs`**，它會重寫 `sw.js` 的檔案清單、`VERSION`（頁面等內容的雜湊）和 `AUDIO_VERSION`（音檔內容的雜湊）。`AUDIO_VERSION` 變了，手機上存過的舊音檔才會整批清掉；只從 GitHub 網頁上傳重做的音檔而沒跑這個指令，聽過該字的學生會繼續聽到舊音檔。`node tools/build-sw.mjs check` 只檢查不改檔。
- 本機開發（localhost／127.0.0.1）預設不註冊 Service Worker，網址加 `?sw` 才註冊；file:// 一律不註冊。
- 安裝按鈕（2026-12-20 改）：Billy 決定**不主動請人安裝**，不在畫面上方跳卡片或提示。首頁最下方有「加到手機主畫面」說明（iPhone、Android 步驟，含「主畫面 App 和 Safari 紀錄分開、用備份搬過去」的提醒），裡面的 `#installBtn` 平常隱藏，瀏覽器送出 `beforeinstallprompt` 才顯示（邏輯在 `pwa.js`，`preventDefault()` 讓瀏覽器不自己跳小提示）。不要再加回上方的安裝卡片。本機測試可以在主控台自己 `dispatchEvent` 一個假的 `beforeinstallprompt`（加上 `prompt`、`userChoice`）。
- 首頁最下方另有 NoUploadWeb 共用頁尾（`#nuw-footer` 和 `/shared/nuw.js`，檔案在 `chungyilin2005-sys.github.io` repo），讀不到時只留一行回首頁連結；它不在 `ENTRIES` 裡，也不要加進去。
- 測試：Claude 桌面版的內建瀏覽器不支援 Service Worker，要用 Edge headless＋CDP 測。Edge 的「模擬離線」擋不住 Service Worker 自己發的請求，測離線要真的關掉本機伺服器。
- 學習紀錄（localStorage）和 Service Worker 無關，做成 PWA 前後都不受影響。注意 Android 上「安裝的 App」和 Chrome 分頁共用同一份 localStorage，但 iOS 加到主畫面後是另一份。

## 6. 不可破壞的設計決策

| 決策 | 理由 |
|---|---|
| 不使用外部套件或 CDN | 學校網路常擋 CDN；舊版用 React＋Babel＋Tailwind 執行時編譯，手機載入很慢。**唯一例外**是獎勵畫面的 GIPHY 動圖（見 5-5）：純裝飾、可關閉、連不上時自動改用內建動畫，不影響練習本身 |
| 字型以 base64 內嵌在 `<style>` 開頭的 @font-face | 不需連外網。不要用格式化工具重排該段，也不要刪除；字型是 Atkinson Hyperlegible（SIL OFL 1.1），I/l/1、rn/m 外形明顯不同，適合形近字練習 |
| 例句與英文選項用無襯線、非斜體；大題字用襯線 | Billy 反映原本襯線斜體在螢幕上不好讀 |
| 作答**前**不顯示選項的英文或字典連結 | 四個選項中只有一個和題目拼字相同，等於洩漏答案 |
| 選項本身不做成連結 | 選項是作答按鈕，做成連結會誤觸 |
| 誘答採形近字，不用同義字 | 練習目標是分辨形近字；同義字會造成兩個正確答案 |
| 洗牌用 Fisher–Yates | `sort(() => Math.random() - 0.5)` 分布不均 |
| 換題時同步重設狀態 | 舊版用 useEffect 重設，換題瞬間會閃出下一題的解析 |
| 例句中譯預設隱藏 | 先讀英文再對照中文，學習效果較好 |
| 介面配色用 CSS 變數，含深色模式 | 新增元素時沿用 `--ink`、`--red` 等變數，不要寫死顏色 |
| 綜合測驗選項不洗牌 | 維持原卷 A–D 順序，學生對照原卷和出處時才一致 |
| 綜合測驗每題都附前一句與後一句 | 綜合測驗是整篇閱讀後作答，部分題目（尤其轉承語、句意判斷）沒有上下文無法判斷 |
| 連續天數用休息卡緩衝（連續達標 7 天得 1 張，最多 2 張） | 一次歸零最容易讓學生放棄；考試週、生病很常見。卡要靠連續達標賺來，不是無條件的免死金牌 |
| `study:log` 格式與鍵名不可任意更改 | 學生累積的打卡紀錄與備份檔都依賴它 |
| 測驗模式依新制比例抽題、不打 100 分 | 讓每次測驗的題型分布接近真實考試；診斷各題型答對率比總分更有用 |

## 7. 修改後的檢查

1. 程式語法：把 `vocab-quiz.html`、`grammar-practice.html`、`index.html` 最後一個 `<script>` 內容存成 .js，跑 `node --check`。
2. 題庫：開啟 `tools/check.html` 按「檢查網站上的五份題庫」（需經網頁伺服器，例如 `python -m http.server`；直接開檔案時改用選檔）。必須**沒有錯誤**。目前正常狀態是 A、C、P 無提醒，B 只有 1 個提醒（diverse 的例句只有衍生字 diversity），G 沒有提醒。
3. 實際操作：四份單字題庫各選「全部」跑過，確認每題 4 個選項、作答後選項右側有字典連結、中譯可切換。綜合測驗頁練習 10 題、測驗模式交卷一次，並測試重新整理後能繼續作答。回首頁確認今日題數有增加、週報數字正確，備份後在另一個瀏覽器還原一次。
4. 版面：手機寬度（約 390px）和桌機各看一次，含深色模式。
5. 改了檢查規則或解析格式時，`vocab-quiz.html` 與 `tools/check.html` 的對應函式（`senses`、`overlaps`、`confusableMap`）要同步修改。
6. 改了 A、B、C 級的單字資料（詞性、例句、中文等）之後，要同步舊站，見下一節。
7. 新增單字、片語或改拼字後，執行 `tools/make_audio.py` 補做音檔（見 5-6），並確認 `audio/` 的檔案數和題庫字數相同。
8. 最後執行 `node tools/build-sw.mjs`，更新離線快取的清單與版本號（見 5-7）。commit 前用 `node tools/build-sw.mjs check` 確認是最新的。

## 7-2. 舊站 gsat-english-site 的同步

Billy 另有一個舊站 `chungyilin2005-sys/gsat-english-site`（網址 `https://nouploadweb.com/gsat-english-site/`，定位是「單字表與列印字卡」，兩站首頁互相連結），有 A、B、C 級三個單字學習頁（字卡、測驗、週計畫、列印字卡等）和一個文法頁。它的單字資料**內嵌在各頁的 `RAW_WORDS` 常數裡**，不讀本儲存庫的 JSON，所以母檔或本儲存庫的題庫修改後，舊站不會自己跟著更新。2026-10 發現舊站的 526 句例句落後（空格沒補回、混入選項列等），已同步一次。

- 舊站的完整說明在它自己的 `AGENTS.md`。通常在 `C:\cowork\gsat-english-site`；沒有的話先 `git clone`。
- A、B 級：本儲存庫的詞性、同字族與例句為準。在舊站資料夾執行 `node tools/sync-ab-from-quiz.js check <本儲存庫資料夾>` 看差異，確認後改 `apply`。只會改詞性、同字族和例句三欄，舊站獨有的考頻資料不動。
- C 級：以 Excel 母檔為準（需要母檔裡的排名、Zipf、優先度）。執行 `python tools/sync-c-data.py C:\cowork\gsat-source\2_題庫母檔\C級題庫_母檔.xlsx`。
- 兩個網站是各自的儲存庫，要分別 commit 與 push。改完先在本機開舊站頁面確認沒有錯誤。
- 修改題庫內容時，順手問 Billy 要不要同步舊站，不要自行 push 舊站。

## 8. 部署注意

- 路徑區分大小寫：`data/A.json` 不能寫成 `Data/a.json`。
- Billy 曾發生把資料夾「裡面的檔案」拖進 GitHub，導致檔案全部落在最外層、網站 404。指導上傳時要強調拖曳**資料夾本身**，並在完成後確認最外層的結構。
- GitHub 網頁沒有移動檔案的功能；搬移方法是編輯檔案時在檔名欄前面加上 `data/`。
- 更新後若畫面沒變，請使用者按 Ctrl＋F5。做成 PWA 後頁面會先連網拿最新，正常情況重新整理一次就會更新。

## 9. 已知問題與待辦

- B 級 793 queer 的中文「古怪的」是舊用法，建議在補充說明加註現代用法。
- B 級原本 7 字沒有例句，2026-12 已補：dine、swell、misunderstand 用歷屆原句（變化形），considerate、dare、subjective、foundation 自編，標「（自編例句）」。片語有 47 個只以選項形式出現，沒有例句。
- 綜合測驗 G.json 185 題皆已有題目句中譯與具體考點說明。中譯以 `**…**` 標出正解對應的中文；原本只有通用文字的 107 題，考點說明改寫為「正解（中文）：理由。其他選項（中文）語意不合。」，冒號前的部分會以粗體顯示。新增或修改題目時請沿用這個格式。
- 111–115 年混合題的「字形變化」填充題未收錄，頁面已註明。
- C 級的同字族是人工整理的常見衍生字，沒有逐一對照參考詞彙表；afterward、hippopotamus 的詞性原始資料有誤（adj.、v.），母檔已更正並記在資料備註。
- 原始資料「同字族」欄混有形近字（如 jury 之於 injury），解析中已排除，母檔 L 欄已是清理後的結果。


## 使用說明與常見問題（2026-12-20）

頁面上的「怎麼用」和「常見問題」是寫死在 HTML 裡的文字（比照購物清單，Google 也讀得到）。改了按鈕名稱、功能或資料存放方式時，記得一起改這段說明，不然說明會和畫面對不上。
