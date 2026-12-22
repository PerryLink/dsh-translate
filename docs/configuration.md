# dsh-translate 完整配置参考

本页列出 `dsh-translate` 的全部 8 个配置键（Schemastery `Config` 字段，非法值在 profile 加载期直接报错）。

## 全部配置键（8 个）

| 键 | 默认值 | 含义 |
|---|---|---|
| `enabled` | `true` | 总开关；设为 `false` 时宿主不挂载任何服务 |
| `targetLang` | `''` | 目标语言代码（如 `zh`、`ja`、`en`）；空字符串自动跟随 Web GUI 当前语言（英文界面时跟随浏览器语言） |
| `provider` / `model` | `''` | 可选显式模型路由，**须同时填写或同时留空**；留空时复用最近一条会话 `request/header` 的路由 |
| `maxSegments` | `40` | 单次模型调用的最大文本段数（1–200） |
| `maxChars` | `6000` | 单次模型调用的最大字符数（200–40000） |
| `timeoutMs` | `60000` | 单次翻译请求超时时间（毫秒，1000–600000） |
| `reasoningEffort` | `'off'` | 单次调用思考强度（`off` / `low` / `high` / `max`）；默认 `off` 关闭思维链以降低延迟与成本 |
| `glossary` | `[]` | 额外要求原样保留的专有名词列表（如内部系统名、产品名） |

## Profile 配置示例

```yaml
- insert:
    - id: dsh-translate
      name: dsh-translate
      config:
        enabled: true
        targetLang: ja
        reasoningEffort: off
        glossary: [Acme Ledger, 内部工单系统]
```
