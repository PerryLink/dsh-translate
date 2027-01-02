# dsh-translate

[![npm version](https://img.shields.io/npm/v/dsh-translate?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-translate)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-translate?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-translate?ref=badge)

> 把整个界面翻成你的语言——用你自己的 DSH 模型，代码、路径、命令和专名一个都不动。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-translate
```

> 社区插件，与 DeepSeek 官方无关。唯一上游仓库：[PerryLink/dsh-translate](https://github.com/PerryLink/dsh-translate)。

![dsh-translate 真实界面：DSH Web UI 插件页显示整页翻译已安装并启用，页面右下角是浮动翻译控件译](docs/assets/dsh-translate-page-control-2026-12-13.png)

*真实截图（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：插件装入隔离 profile 后已启用，页面右下角出现浮动控件「译」。*

<!-- automd:npm-downloads -->
> npm 累计下载量：**15,457**（2026-08-16 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-translate)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 在 DSH Web 页面点击右下角浮动按钮「译」触发整页翻译（自动保护代码块与路径），再次点击「原文」一键还原。

## 简介

`dsh-translate` 是面向 DeepSeek Harness Web GUI 的显示层整页翻译插件。它在浏览器端先将代码块、行内代码、文件路径、Shell 命令、URL、标识符、版本号、哈希、数字与产品名遮罩为 `⟦n⟧` 占位符，再通过宿主当前配置的模型路由翻译纯散文，最后在浏览器还原占位符并写回 DOM。所有译文仅驻留渲染层与浏览器缓存，不写会话日志、不改工作区文件。

> 包名迁移说明：自 `0.3.0` 起 `dsh-translate` 为整页翻译插件；原 `0.2.x` 的厂商参数映射与确定性 JSON 修复功能已迁至 [dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)（`1.0.0`）。旧配置键（`repair.*`、`rosettaDataPath`）会被安全忽略，不会阻塞 profile 加载。

## 快速上手

1. 安装插件到 Web profile：

```sh
dsh plugin --profile web add dsh-translate
```

2. 重载 DSH Web GUI，确认当前 profile 已配置可用的 `llm` 模型路由（或先发送一条任意会话消息以产生 `request/header`）。
3. 点击页面右下角浮动按钮「译」开始整页翻译，按钮切换为「原文」；再次点击即可整体还原为原文。

> **适用范围与成本提示**：仅作用于 **DSH Web GUI**（不适用于 `dsh tui`）；点击「译」会复用当前配置的模型路由消耗对应 token，建议保持 `reasoningEffort: "off"` 以降低翻译延迟与成本。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **受保护片段精准遮罩**：自动保护 `code` / `pre` 代码块、文件路径、glob、命令与参数、URL、邮箱、环境变量、标识符、版本号、哈希、纯数字与内置/自定义词表中的产品名；若模型改动、丢失或新增占位符，该段自动回退保留原文。
- **复用自有模型路由**：无需额外 API Key 或独立 provider，默认复用最近一条 `request/header` 路由，也可通过 `provider` / `model` 显式指定，并支持 `reasoningEffort: "off"` 关闭思考链以降低翻译成本。
- **显示层无副作用与本地缓存**：原文常驻内存随时可一键还原；同原文同目标语言仅翻译一次并缓存于浏览器 `localStorage`（上限 600 条），不污染会话记录或磁盘。
- **动态与隐藏内容感知**：流式输出期间等待 350ms 安静期后再翻译，通过 `MutationObserver` 用缓存自动补贴 React 重渲染节点，并提前翻译隐藏弹窗文案。

## 工作原理

![dsh-translate 结构图：浏览器在 DOM 中遮罩受保护片段，宿主按批调用自有模型路由翻译散文，浏览器校验并还原占位符后写回文本节点](docs/assets/dsh-translate-flow-v5-light.svg)

浏览器端通过 `translatePage` Typert 服务向宿主发送 `status` 与 `translate` 请求；宿主按 `maxSegments` / `maxChars` 分批调用模型路由并返回 `translations[]`、`failed[]` 与实际路由状态，浏览器核对占位符完整性后将成功段落写回对应 DOM 文本节点。

## 命令、工具与界面

| 入口 | 类型 | 作用说明 |
|---|---|---|
| 「译」/「原文」按钮 | Web 右下角浮动控件 | 一键触发整页翻译或整体还原为原文；无可用路由时显示原因提示 |
| `translatePage` (`status` / `translate`) | Typert 服务 | 宿主侧查询模型路由状态并执行分批散文翻译 |

## 配置

全部 8 个配置键均为 Schemastery 校验字段；完整说明与示例见 [docs/configuration.md](docs/configuration.md)。

| 配置键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `enabled` | `boolean` | `true` | 插件总开关；为 `false` 时宿主不挂载服务 |
| `targetLang` | `string` | `""` | 目标语言；留空时跟随 Web GUI 或浏览器语言 |
| `provider` / `model` | `string` | `""` | 可选显式模型路由（需同时填写或同时留空） |
| `maxSegments` | `number` | `40` | 单次模型调用的段落数上限（1–200） |
| `maxChars` | `number` | `6000` | 单次模型调用的字符数上限（200–40000） |
| `timeoutMs` | `number` | `60000` | 单次翻译请求超时时间（毫秒，1000–600000） |
| `reasoningEffort` | `'off' \| 'low' \| 'high' \| 'max'` | `'off'` | 翻译调用的思考强度，默认关闭以节省额度 |
| `glossary` | `string[]` | `[]` | 额外需要原样保留的专有名词或内部系统名列表 |

## 安全边界、权限与已知限制

- **数据与凭据边界**：插件不读取也不保存任何 API Key，不写会话日志、工作区文件或 DSH 配置；出网仅发送遮罩后的纯散文至用户自己配置的模型 provider。
- **非文本内容限制**：不对图片内文字、Canvas 或 PDF 预览执行 OCR。
- **渲染层行为**：React 重渲染时可能偶发极短瞬态闪回，由 `MutationObserver` 从本地缓存即时补贴，不会重复消耗模型额度。

## 兼容性

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 客户端 `web` · 协议 `harness-profile` · 许可证 `Apache-2.0`
<!-- /automd:compat -->

## 扩展与进阶

- **指定低成本快速模型**：在配置中显式设置 `provider` 与 `model` 并保持 `reasoningEffort: "off"`，可将翻译流量与主对话推理模型分离。
- **定制术语保护词表**：通过 `glossary` 追加企业内部系统名、产品代号或专业术语，确保整页翻译时不被误译。

## FAQ

**Q：点击「译」提示 `no model route` 怎么办？**
先在任意会话中发送一条消息以生成 `request/header`，或在插件配置中同时填写 `provider` 与 `model`。

**Q：这会替代 DSH 内置的多语言界面吗？**
不会。本插件面向对话内容与第三方插件文案的动态翻译，与 DSH 内置的 8 种 UI locale 互补共存。

## 生态与互操作

`dsh-translate` 是 PerryLink DSH 插件家族成员，可与 `dsh-composer-history`、`dsh-output-styles` 等 Web 客户端插件共同使用。完整 99 个插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
