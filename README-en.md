# dsh-translate

> Translate the entire Web UI into your language using your own DSH model route—while keeping code, paths, commands, and product names untouched.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-translate
```

> Community plugin, unaffiliated with DeepSeek. Canonical repository: [PerryLink/dsh-translate](https://github.com/PerryLink/dsh-translate).

![dsh-translate real screenshot: DSH Web UI Plugins page showing Full-page Translation enabled with the floating translate control in the bottom-right corner](docs/assets/dsh-translate-page-control-2026-12-13.png)

*Real capture (2026-12-13, DSH `dsh-v0.3.0-rc.1`): plugin enabled in an isolated profile with its floating translate control visible in the bottom-right corner.*

<!-- automd:npm-downloads -->
> npm total downloads: **15,457** (2026-08-16 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-translate); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Introduction

`dsh-translate` is a display-only full-page translation plugin for the DeepSeek Harness Web GUI. In the browser, it masks code blocks, inline code, file paths, shell commands, URLs, identifiers, versions, hashes, numbers, and product names into `⟦n⟧` placeholders, sends only the remaining prose to the host using your active model route, and restores placeholders verbatim in the DOM—never touching session logs or workspace files.

> Package rename notice: Starting in `0.3.0`, `dsh-translate` is the full-page translation plugin. The former `0.2.x` vendor parameter mapping and deterministic JSON repair plugin moved to [dsh-param-repair](https://github.com/PerryLink/dsh-param-repair) (`1.0.0`). Legacy config keys (`repair.*`, `rosettaDataPath`) are ignored safely.

## Quick Start

1. Install the plugin into your Web profile:

```sh
dsh plugin --profile web add dsh-translate
```

2. Reload the DSH Web GUI and make sure your profile has a working `llm` route (send one message in any session to establish `request/header`, or set `provider` / `model` explicitly).
3. Click the floating translate button in the bottom-right corner to translate the page; click again to restore the original text instantaneously.

> **Scope & cost note**: Works in **DSH Web GUI only** (not `dsh tui`). Clicking the translate button consumes tokens on your configured DSH model route — keep `reasoningEffort: "off"` to minimize latency and cost.

## Core Capabilities

- **Placeholder Masking for Technical Tokens**: Shields `code`/`pre` blocks, paths, globs, commands, URLs, emails, environment variables, identifiers, versions, hashes, numbers, and glossary terms; any segment where the model drops, alters, or adds a placeholder automatically falls back to its original text.
- **Bring Your Own Model Route**: Reuses the latest `request/header` route (or explicit `provider`/`model` overrides) with no bundled keys or external providers, defaulting to `reasoningEffort: "off"` to avoid paying for chain-of-thought tokens.
- **Display-Only & Locally Cached**: Keeps originals in memory for one-click restore and caches translated segments in browser `localStorage` (up to 600 entries) without writing to disk or session logs.
- **Dynamic DOM & Hidden Overlay Support**: Waits 350ms during streaming output before translating, reapplies cached translations after React re-renders via `MutationObserver`, and pre-translates hidden dialogs.

## How It Works

![dsh-translate architecture: browser masks protected spans in DOM, host batches prose to the configured model route, and browser verifies and restores placeholders into text nodes](docs/assets/dsh-translate-flow-v5-light.svg)

The client calls the host's `translatePage` Typert service (`status` and `translate`). The host batches prose within `maxSegments` and `maxChars` bounds, returning `translations[]`, `failed[]`, and route status so the browser can verify placeholder integrity before updating DOM text nodes.

## Commands, Tools & UI

| Surface | Kind | Purpose |
|---|---|---|
| Floating Translate / Original Button | Web bottom-right control | Toggle full-page translation or restore original text; surfaces route diagnostics if unavailable |
| `translatePage` (`status` / `translate`) | Typert service | Report model route readiness and execute batched prose translation on the host |

## Configuration

All 8 configuration keys are validated by Schemastery. See [docs/configuration.md](docs/configuration.md) for full examples and constraints.

| Key | Type | Default | Description |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Master toggle; when `false`, the host mounts nothing |
| `targetLang` | `string` | `""` | Target language code; empty follows the Web GUI or browser locale |
| `provider` / `model` | `string` | `""` | Optional explicit route (set both or leave both empty) |
| `maxSegments` | `number` | `40` | Maximum text segments per model call (1–200) |
| `maxChars` | `number` | `6000` | Maximum characters per model call (200–40000) |
| `timeoutMs` | `number` | `60000` | Per-request timeout in milliseconds (1000–600000) |
| `reasoningEffort` | `'off' \| 'low' \| 'high' \| 'max'` | `'off'` | Reasoning effort for translation batches (`off` avoids CoT billing) |
| `glossary` | `string[]` | `[]` | Additional product or internal system names preserved verbatim |

## Security Boundaries, Permissions & Known Limitations

- **Credentials & Storage**: Never reads or stores API keys and never writes to session logs, workspace files, or DSH config; only masked prose is sent to your configured provider.
- **Non-Text Media**: Does not perform OCR on images, Canvas elements, or PDF previews.
- **Render-Layer Behavior**: React re-renders can occasionally cause a brief flash before `MutationObserver` reapplies cached translations (no extra model calls are made).

## Compatibility

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Client `web` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## Extensions & Advanced Usage

- **Dedicated Fast Translation Route**: Pin a low-latency `provider` and `model` with `reasoningEffort: "off"` to separate page translation cost from your primary reasoning model.
- **Custom Glossary Protection**: Add internal tool names, codenames, or domain terms to `glossary` so they stay intact across languages.

## FAQ

**Q: Why does clicking the button show `no model route`?**
Send at least one message in any session to populate `request/header`, or configure both `provider` and `model` explicitly.

**Q: Does this replace DSH's built-in UI locales?**
No. It translates conversation content and third-party plugin copy alongside DSH's 8 built-in UI locales.

## Ecosystem & Interoperability

`dsh-translate` is part of the PerryLink DSH plugin family and works smoothly with `dsh-composer-history` and `dsh-output-styles`. See the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
