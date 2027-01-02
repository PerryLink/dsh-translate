# dsh-translate — DSH Web GUI 显示层整页翻译

> 把整个界面翻成你的语言——用你自己的 DSH 模型，代码、路径、命令和专名一个都不动。

## 一句话安装

```sh
dsh plugin --profile web add dsh-translate
```

## 适用场景

- 阅读多语言对话、第三方英文插件界面或长篇技术回复，希望直接以母语浏览而不破坏代码与命令。
- 希望复用当前 DSH profile 已配置的模型路由，不额外申请或保管第三方翻译 API Key。
- 需要纯显示层译文，不修改会话记录、不写工作区文件，随时可一键切回原文。

## 核心亮点

- **受保护片段精准遮罩**：浏览器端自动将 `code`/`pre` 代码块、文件路径、Shell 命令、URL、环境变量、标识符、版本号、哈希、数字与产品名遮罩为 `⟦n⟧` 占位符；模型若改动或丢失占位符则该段自动回退原文。
- **复用自有模型路由**：默认复用最近一条 `request/header` 路由，也可通过 `provider` / `model` 显式指定低成本快速模型，默认 `reasoningEffort: "off"` 降低延迟与成本。
- **本地缓存与动态感知**：原文常驻内存可一键还原；译文缓存于浏览器 `localStorage`（上限 600 条），流式输出等待 350ms 安静期，`MutationObserver` 自动补贴 React 重渲染节点。
- **零副作用边界**：不读写 API Key，不写会话日志或磁盘，仅作用于 DSH Web GUI（不适用于 `dsh tui`）。

## 快速上手

1. 运行 `dsh plugin --profile web add dsh-translate` 并重载 DSH Web GUI。
2. 确认当前 profile 已配置可用 `llm` 路由（或先发送一条任意会话消息）。
3. 点击页面右下角浮动按钮「译」开始整页翻译；再次点击「原文」一键还原。

## 关键配置（共 8 项）

- `enabled`（默认 `true`）：插件总开关。
- `targetLang`（默认 `""`）：目标语言，留空时跟随 Web GUI 或浏览器语言。
- `provider` / `model`（默认 `""`）：可选显式模型路由（需同时填写或同时留空）。
- `maxSegments`（默认 `40`）与 `maxChars`（默认 `6000`）：单次翻译分批上限。
- `timeoutMs`（默认 `60000`）：单次翻译请求超时时间（毫秒）。
- `reasoningEffort`（默认 `'off'`）：思考强度，建议保持关闭以节省额度。
- `glossary`（默认 `[]`）：额外原样保留的专有名词或内部系统名列表。

## 实拍预览与架构

- ![DSH Web UI 整页翻译浮动控件](assets/dsh-translate-page-control-2026-12-13.png)
- ![dsh-translate 遮罩与分批翻译流程图](assets/dsh-translate-flow-v5-light.svg)

## 兼容性与许可证

- DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 客户端 `web` · 许可证 `Apache-2.0`
- 完整文档见仓库根目录 `README.md` 与 `docs/configuration.md`。
