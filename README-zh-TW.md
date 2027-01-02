# dsh-translate

> 把整個介面翻成你的語言——使用你自己的 DSH 模型，程式碼、路徑、命令與專有名詞一字不動。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-translate
```

> 社群外掛，與 DeepSeek 官方無關。唯一上游倉庫：`PerryLink/dsh-translate`。

![dsh-translate 實拍介面：DSH Web UI 外掛頁顯示整頁翻譯已安裝並啟用，頁面右下角出現浮動翻譯按鈕](docs/assets/dsh-translate-page-control-2026-12-13.png)

*實拍截圖（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：外掛載入隔離 profile 並啟用後，頁面右下角會出現浮動按鈕「譯」。*

### 裝完後第一步試試

> 在 DSH Web 介面點擊右下角浮動按鈕「譯」即可觸發整頁翻譯（自動保護程式碼區塊與路徑），再次點擊「原文」一鍵還原。

## 簡介

`dsh-translate` 是面向 DeepSeek Harness Web GUI 的純顯示層整頁翻譯外掛。它在瀏覽器端先將程式碼區塊、行內程式碼、檔案路徑、Shell 命令、URL、識別符、版本號、雜湊、純數字與產品名稱遮罩為 `⟦n⟧` 佔位符，再透過宿主目前設定的模型路由翻譯純散文，最後在瀏覽器還原佔位符並寫回 DOM。所有譯文僅駐留於渲染層與瀏覽器快取，不寫入工作階段日誌，也不修改工作區檔案。

> 套件名稱遷移說明：自 `0.3.0` 起 `dsh-translate` 為整頁翻譯外掛；原 `0.2.x` 的廠商參數對映與確定性 JSON 修復功能已遷至 `dsh-param-repair`（`1.0.0`）。舊設定鍵（`repair.*`、`rosettaDataPath`）會被安全忽略，不會阻塞 profile 載入。

## 快速上手

1. 安裝外掛至 Web profile：

```sh
dsh plugin --profile web add dsh-translate
```

2. 重新載入 DSH Web GUI，確認目前 profile 已設定可用的 `llm` 模型路由（或先發送一則任意對話訊息以產生 `request/header`）。
3. 點擊頁面右下角浮動按鈕「譯」開始整頁翻譯，按鈕會切換為「原文」；再次點擊即可整頁還原為原文。

> **適用範圍與成本提示**：僅適用於 **DSH Web GUI**（不適用於 `dsh tui`）；點擊「譯」會複用目前設定的模型路由並消耗對應 token，建議保持 `reasoningEffort: "off"` 以降低延遲與成本。

## 核心能力

- **受保護片段精準遮罩**：自動保護 `code` / `pre` 程式碼區塊、檔案路徑、glob、命令與參數、URL、電子郵件、環境變數、識別符、版本號、雜湊、純數字與內建/自訂詞表中的產品名稱；若模型改動、遺漏或新增佔位符，該段落會自動回退保留原文。
- **複用自有模型路由**：無須額外 API Key 或獨立 provider，預設複用最近一筆 `request/header` 路由，亦可透過 `provider` / `model` 顯式指定，並支援 `reasoningEffort: "off"` 關閉思考鏈以節省額度。
- **顯示層無副作用與本機快取**：原文常駐記憶體隨時可一鍵還原；相同原文與目標語言僅翻譯一次並快取於瀏覽器 `localStorage`（上限 600 筆），不污染對話記錄或磁碟。
- **動態與隱藏內容感知**：串流輸出期間等待 350ms 安靜期後再翻譯，透過 `MutationObserver` 以快取自動補貼 React 重渲染節點，並預先翻譯隱藏彈窗文案。

## 工作原理

![dsh-translate 架構圖：瀏覽器在 DOM 中遮罩受保護片段，宿主分批呼叫自有模型路由翻譯散文，瀏覽器校驗並還原佔位符後寫回文字節點](docs/assets/dsh-translate-flow-v5-light.svg)

瀏覽器端透過 `translatePage` Typert 服務向宿主發送 `status` 與 `translate` 請求；宿主按 `maxSegments` / `maxChars` 分批呼叫模型路由並回傳 `translations[]`、`failed[]` 與實際路由狀態，瀏覽器核對佔位符完整性後將成功段落寫回對應 DOM 文字節點。

## 命令、工具與介面

| 入口 | 類型 | 作用說明 |
|---|---|---|
| 「譯」/「原文」按鈕 | Web 右下角浮動控件 | 一鍵觸發整頁翻譯或整體還原原文；無可用路由時顯示原因提示 |
| `translatePage` (`status` / `translate`) | Typert 服務 | 宿主側查詢模型路由狀態並執行分批散文翻譯 |

## 設定

全部 8 個設定鍵皆為 Schemastery 校驗欄位；完整說明與範例見 [docs/configuration.md](docs/configuration.md)。

| 設定鍵 | 類型 | 預設值 | 說明 |
|---|---|---|---|
| `enabled` | `boolean` | `true` | 外掛總開關；設為 `false` 時宿主不掛載服務 |
| `targetLang` | `string` | `""` | 目標語言；留空時跟隨 Web GUI 或瀏覽器語言 |
| `provider` / `model` | `string` | `""` | 可選顯式模型路由（需同時填寫或同時留空） |
| `maxSegments` | `number` | `40` | 單次模型呼叫的段落數上限（1–200） |
| `maxChars` | `number` | `6000` | 單次模型呼叫的字元數上限（200–40000） |
| `timeoutMs` | `number` | `60000` | 單次翻譯請求逾時時間（毫秒，1000–600000） |
| `reasoningEffort` | `'off' \| 'low' \| 'high' \| 'max'` | `'off'` | 翻譯呼叫的思考強度，預設關閉以節省額度 |
| `glossary` | `string[]` | `[]` | 額外需要原樣保留的專有名詞或內部系統名稱清單 |

## 安全邊界、權限與已知限制

- **資料與憑證邊界**：外掛不讀取也不儲存任何 API Key，不寫入工作階段日誌、工作區檔案或 DSH 設定；對外僅發送遮罩後的純散文至使用者自行設定的模型 provider。
- **非文字內容限制**：不對圖片內文字、Canvas 或 PDF 預覽執行 OCR。
- **渲染層行為**：React 重渲染時偶爾可能出現極短暫閃回，由 `MutationObserver` 從本機快取即時補貼，不會重複消耗模型額度。

## 相容性

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 用戶端 `web` · 協定 `harness-profile` · 授權 `Apache-2.0`

## 擴充與進階

- **指定低成本快速模型**：在設定中顯式指定 `provider` 與 `model` 並維持 `reasoningEffort: "off"`，可將翻譯流量與主對話推理模型分離。
- **自訂術語保護詞表**：透過 `glossary` 追加企業內部系統名稱、產品代號或專業術語，確保整頁翻譯時不被誤譯。

## FAQ

**Q：點擊「譯」提示 `no model route` 怎麼辦？**
請先在任意對話中發送一則訊息以產生 `request/header`，或在外掛設定中同時填寫 `provider` 與 `model`。

**Q：這會取代 DSH 內建的多語系介面嗎？**
不會。本外掛面向對話內容與第三方外掛文案的動態翻譯，與 DSH 內建的多語系 UI locale 互補共存。

## 生態與互操作

`dsh-translate` 是 PerryLink DSH 外掛家族成員，可與 `dsh-composer-history`、`dsh-output-styles` 等 Web 用戶端外掛共同使用。完整外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```sh
pnpm install
pnpm run check
```

基於 [Apache-2.0](LICENSE) 授權條款開源。
