<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-hero-zh-dark.webp">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-hero-zh-light.webp" width="100%" alt="dsh-translate：DeepSeek Harness 的整页翻译插件——浏览器把代码、路径、命令、URL 与产品名遮成占位符，宿主用你当前会话的模型路由翻译，丢了占位符的段落保留原文；右侧是 Config 默认值（maxSegments 40、maxChars 6000、timeoutMs 60000）">
</picture>

</div>

# dsh-translate

当前版本 `0.3.15`。

**把整个界面翻成你的语言——用你自己的 DSH 模型，代码、路径、命令和专名一个都不动。**

DeepSeek Harness 的整页翻译插件：浏览器半边遍历当前页面上的文字，把需要保留的片段（代码块与行内代码、文件路径、shell 命令、URL、标识符、版本号、哈希、数字、产品名）先遮成、`⟦n⟧` 占位符，再把剩下的散文交给宿主半边；宿主用**你当前会话已经配置好的模型路由**翻译，把结果交回浏览器，浏览器把占位符还原后写回原来的文本节点。原文一直留在内存里，点一下「原文」就整体还原。

只改显示层：**不写会话日志、不改工作区文件、不把译文落盘**。会话记录里永远是模型真正说过的话。

> **0.3.0 起，`dsh-translate` 是整页翻译插件。** 原来的「厂商参数映射 + 确定性 JSON 修复」已改名为
> [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair)（1.0.0）。如果你是从 0.2.x 升上来的，
> 要保留原功能请安装 `dsh-param-repair` 并移除本行；旧配置键（`repair.*`、`rosettaDataPath`）在新插件里会被忽略，
> 不会导致 profile 加载失败。

最近一次核验：DeepSeek Harness `dsh-v0.3.0-rc.1`（2026-12-12）。

[English](README-en.md) · [简体中文](README.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

## 翻什么，不翻什么

| 会翻译 | 原样保留 |
|---|---|
| 助手回复、推理摘要、工具输出里的散文 | 代码块与行内代码（`code` / `pre`） |
| Markdown 标题、列表、表格、链接文字 | 文件路径、glob、命令与参数、URL、邮箱 |
| 按钮、标签、设置项等界面文案 | JSON 键、环境变量、`dsh-*` / `snake_case` / `camelCase` 标识符 |
| 页面里其它插件的文字（含隐藏弹窗） | 版本号、哈希、纯数字、`⟦n⟧` 占位符本身 |
| —— | 词表里的产品名：DeepSeek Harness、Cordis、npm、GitHub、Gitee、GitCode、Phocinae、PerryLink 等 |

判定规则：一个文本节点里如果**没有任何可翻译的散文**（例如整段都是路径或代码），直接跳过；如果模型丢掉、改了或新增了占位符，这一段就放弃翻译、保留原文，而不是把半个占位符写进页面。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-flow-v5-light.svg" width="100%" alt="dsh-translate 结构图：浏览器在 DOM 里遮住受保护片段，宿主按批用你自己的模型路由翻译，浏览器再把占位符还原到原来的文本节点；输出是译文、失败下标与路由状态">
</picture>

*结构：遮罩 → 翻译 → 还原；`translatePage/translate` 返回 `translations[]`、`failed[]` 以及实际使用的 provider 与 model，`status` 只报告路由是否可用。图内只出现真实的方法名、字段名与配置名，五语共用同一张结构图。*

## 安装

```sh
dsh plugin --profile <name> add dsh-translate
```

装好后重载 Web GUI，页面右下角会出现「译」按钮：点一次开始整页翻译（按钮变成「原文」），再点一次还原。

## 运行前提

翻译走**你自己的模型**，插件不内置 key、不内置 provider：

1. 当前 profile 里要有 `llm` 服务和一个可用的 provider（正常对话能跑就满足）；
2. 路由默认取**最近一条 `request/header`**——也就是说，先在任意会话里发过一条消息最稳；也可以在配置里显式写死 `provider` / `model`。

没路由时按钮会显示原因（例如 `no model route: ...`），页面不会被改动。

## 配置

`cordis.patch.yml` 里的每一格都是 Schemastery 字段，写错会在 profile 加载时直接报错：

| 键 | 默认 | 含义 |
|---|---|---|
| `enabled` | `true` | 总开关；`false` 时宿主不挂载任何东西 |
| `targetLang` | `''` | 目标语言；空 = 跟随 Web GUI 当前语言（英文界面时跟随浏览器语言） |
| `provider` / `model` | `''` | 可选显式路由，**要么都填要么都空**；空 = 用最近会话的路由 |
| `maxSegments` | `40` | 单次模型调用的段数上限（1–200） |
| `maxChars` | `6000` | 单次模型调用的字符上限（200–40000） |
| `timeoutMs` | `60000` | 单次调用超时（1000–600000） |
| `reasoningEffort` | `off` | 单次调用的思考强度：`off`、`low`、`high`、`max`；`off` 关闭思考，翻译批次不再为思维链付费 |
| `glossary` | `[]` | 额外要求原样保留的词（产品名、内部系统名等） |

例：强制翻成日文，并把内部系统名加进词表：

```yaml
- id: dsh-translate
  name: dsh-translate
  config:
    enabled: true
    targetLang: ja
    glossary: [Acme Ledger, 内部工单系统]
```

## 成本与隐私

- **只翻页面上的文字（隐藏弹窗也会提前翻好），按需触发**：默认不会在后台自动跑；点按钮才开始，关掉就停。
- **结果缓存**：同一段原文（同一目标语言）只翻一次，缓存在浏览器 `localStorage`（上限 600 条），清掉站点数据即消失。
- **出网内容**：只有被遮掉受保护片段之后的散文会发给你配置的模型 provider；路径、代码、命令、密钥形态的标识符不会作为可翻译文本发出。
- **不落盘**：译文只存在于当前页面的 DOM 和浏览器缓存；会话日志、工作区、DSH 配置都不写。
- **不碰凭据**：插件不读也不保存任何 API key；鉴权完全走宿主已有的 provider 配置。

## 能力表

| 你会问 | 它会做什么 | 它不会做什么 |
|---|---|---|
| 页面是英文，我想整页看成中文/日文。 | 点右下角「译」触发整页翻译：浏览器把代码、路径、命令、URL、标识符、版本号、哈希、数字和产品名遮成 `⟦n⟧` 占位符，宿主用你当前会话的模型路由翻散文，浏览器再把占位符还原后写回原文本节点。 | 不动渲染层以外的东西：不写会话日志、不改工作区文件、不把译文落盘；图片、Canvas 和 PDF 预览不做 OCR；也不替代界面内置的 8 种 locale。 |
| 翻译会花我自己的模型额度吗？ | 会：只有遮罩后的散文会发给你配置的 `provider` / `model`，并可用 `maxSegments`、`maxChars`、`timeoutMs`、`reasoningEffort` 限流省费；同一段原文（同一目标语言）只翻一次，缓存在浏览器 `localStorage`（上限 600 条）。 | 插件不内置 key、不内置 provider，也不读或保存任何凭据；没有可用路由时按钮只显示原因（如 `no model route: ...`），页面不被改动。 |
| 模型弄丢、改动或新增了一个占位符怎么办？ | 那一段放弃翻译、保留原文并报告失败，而不是把半个占位符写进页面；回退以段为单位，同一批里的其余段落照常显示译文。 | 不会猜一个占位符位置硬塞或悄悄删掉占位符，也不保证 React 重渲染时零闪动（极端情况下会看到一次极短闪动）。 |
| 译完还能回到原文吗？ | 能：点「原文」整体还原；原文一直留在内存里，译文只存在于当前页面的 DOM 和浏览器缓存。 | 不改变会话里模型真正说过的话——会话记录里永远是原文。 |

## 已知限制

- 翻译发生在**渲染层**：React 重新渲染某个节点时会把原文写回，插件的 MutationObserver 会用缓存把译文再贴回去（不会重复调用模型）；极端情况下会看到一次极短的闪动。
- 流式输出期间文字一直在变，插件等一小段安静期（350ms）再翻；正在生成的长回复可能延迟出现译文。
- 图片里的文字、Canvas、PDF 预览不做 OCR。
- 隐藏元素（`display:none` 的弹窗等）也会被遍历——弹窗打开时已是译文，不需要再请求模型。
- 界面本身已有 8 种内置语言（en / zh / ja / es / fr / de / ru / pt）；本插件翻的是**内容**和第三方插件的英文文案，不替代内置 locale。

## 开发

```sh
pnpm install
pnpm test        # 36 个用例：遮罩/还原、占位符校验、批处理、路由解析、jsdom DOM 行为、两端 descriptor 一致性
pnpm run lint
```

结构：

- `index.mjs` — 宿主插件入口（Config + 挂载服务）
- `lib/service.mjs` — `translatePage` Typert 服务（status / translate）
- `lib/engine.mjs` — 提示词、批处理、解析、占位符校验（无 cordis / 无 DOM，可单测）
- `lib/wire.mjs` — 两端共享的调用描述符
- `typert.host.mjs` — 宿主 Typert 清单
- `client/index.js` — 手写客户端包：DOM 遍历、遮罩、缓存、浮动按钮

![dsh-translate 测试套件：真实运行 pnpm test——32 个用例全部通过、0 失败，用时 4.6 秒](https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-demo.gif)

*Illustrative mockup — frames rendered from the real command output; not a screenshot.*

*动图是 2026-11-21 在本检出中真实运行的 `pnpm test`，用 Node 自带的 TAP reporter 回放：32 个用例、0 失败、4.6 秒，不联网。上面「开发」一节里的用例数是当时写下的；这段回放是当前的输出。*

## License

Apache-2.0。社区插件，与 DeepSeek 官方无关。

## 兼容性

- DeepSeek Harness：`dsh-v0.3.0-rc.1`（2026-12-13 验证）
- Node 与运行时要求：见 `package.json#engines`；宿主契约见 `docs/compatibility.md`


## 家族与致谢

<details>
<summary>展开全部插件</summary>

| 插件 | 状态 |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 已退役 — 见仓库 README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 已退役 — 见仓库 README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 已退役 — 见仓库 README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
