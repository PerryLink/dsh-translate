<div align="center">

<picture>
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-page-control-2026-12-13.png" width="100%" alt="dsh-translate real UI: the DSH Web UI Plugins page showing the page-translation plugin installed and enabled, with its injected floating control (译) at the bottom-right of the page">
</picture>

<sub>Real screenshot (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): with the plugin installed in an isolated profile, the Plugins page lists it as installed and enabled and its injected floating control (译) appears at the bottom-right of the page. A full-page translation run needs a working model route; the isolated capture profile has none, so the screenshot records the real installation and control (no translation was triggered) — see <code>blockedSurfaces</code> in <code>capture.json</code>.</sub>

</div>

# dsh-translate

Current version `0.3.20`.

**Translate the whole interface into your language — with your own DSH model route, and without touching code, paths, commands or product names.**

An end-to-end translator for DeepSeek Harness. The browser half walks the page's text, masks every span that must stay verbatim (code blocks and inline code, file paths, shell commands, URLs, identifiers, versions, hashes, numbers, product names) into, `⟦n⟧` placeholders, and sends the remaining prose to the host half. The host translates with **the model route your current session already uses**, the browser restores the placeholders and writes the result back into the same text nodes. Originals stay in memory; one click on **Original** restores the page.

Display-only by design: the session log, the workspace and the DSH config are never written. The transcript keeps exactly what the model said.

> **Since 0.3.0, `dsh-translate` is the full-page translator.** The former "vendor parameter
> mapping + deterministic JSON repair" plugin is now
> [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair) (1.0.0). If you upgraded from
> 0.2.x and need that behaviour, install `dsh-param-repair` and remove this row; old config keys
> (`repair.*`, `rosettaDataPath`) are ignored by the new plugin and do not fail the profile.

Last verified on DeepSeek Harness `dsh-v0.3.0-rc.4` (2026-12-18).

[English](README-en.md) · [简体中文](README.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

## What is translated

| Translated | Kept verbatim |
|---|---|
| Assistant prose, reasoning summaries, tool output prose | Fenced and inline code (`code` / `pre`) |
| Markdown headings, lists, tables, link labels | File paths, globs, commands and flags, URLs, emails |
| Buttons, labels, settings copy | JSON keys, env vars, `dsh-*` / `snake_case` / `camelCase` identifiers |
| Copy from other plugins (hidden popovers included) | Versions, hashes, plain numbers, and the `⟦n⟧` placeholders |
| — | Product terms: DeepSeek Harness, Cordis, npm, GitHub, Gitee, GitCode, Phocinae, PerryLink, … |

A text node with no prose left (for example a path or a code span) is skipped. If the model loses, renumbers or invents a placeholder, that segment keeps its original text instead of writing a half-masked string into the page.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-flow-v5-light.svg" width="100%" alt="dsh-translate structure: the browser masks protected spans in the DOM, the host translates batched segments through your own model route, and the browser restores placeholders into the same text nodes; the outputs are the translations, the failed indexes and the status of the route">
</picture>

*Structure: mask → translate → restore; `translatePage/translate` returns `translations[]`, `failed[]` and the provider and model actually used, while `status` only reports whether a route is resolvable. The token labels inside the diagram are the real method, field and config names, so the same picture serves all five languages.*

## Install

```sh
dsh plugin --profile <name> add dsh-translate
```

Reload the Web GUI: a **Translate** pill appears at the bottom-right. Click once to translate the page (it becomes **Original**); click again to restore.

## Requirements

Translation uses **your own model**, with no bundled key and no bundled provider:

1. The profile needs an `llm` service and a working provider (a normal chat already proves it);
2. The route defaults to the newest `request/header` recorded by a live session, so send one message first — or pin `provider` / `model` in the config.

Without a route the control shows the reason (for example `no model route: …`) and the page is left untouched.

## Configuration

Every key is a Schemastery field; an invalid value fails the profile load loudly.

| Key | Default | Meaning |
|---|---|---|
| `enabled` | `true` | Master switch; `false` mounts nothing |
| `targetLang` | `''` | Target language; empty follows the Web GUI locale (browser language when the UI is English) |
| `provider` / `model` | `''` | Optional explicit route; **both or neither**; empty inherits the newest session route |
| `maxSegments` | `40` | Segments per model call (1–200) |
| `maxChars` | `6000` | Characters per model call (200–40000) |
| `timeoutMs` | `60000` | Per-call deadline (1000–600000) |
| `reasoningEffort` | `off` | Thinking effort per call: `off`, `low`, `high`, `max`; `off` disables thinking so a translation batch never pays for chain-of-thought |
| `glossary` | `[]` | Extra terms to keep verbatim |

Example: force Japanese and protect internal product names:

```yaml
- id: dsh-translate
  name: dsh-translate
  config:
    enabled: true
    targetLang: ja
    glossary: [Acme Ledger, Internal Ticketing]
```

## Cost and privacy

- **On demand, page text only (hidden popovers are translated before they open)**: nothing runs in the background until the control is clicked; turning it off stops the work.
- **Cache**: the same source segment (same target language) is translated once and cached in browser `localStorage` (600 entries max); clearing site data clears it.
- **What leaves the machine**: only prose with protected spans masked, sent to the provider you configured; paths, code, commands and key-shaped identifiers are not sent as translatable text.
- **No persistence**: translations live in the DOM and the browser cache; the session log, workspace and DSH config are untouched.
- **No credentials**: the plugin never reads or stores an API key; authentication stays with the host provider configuration.

## Capability table

| You ask | What it does | What it does not do |
|---|---|---|
| The page is in English and I want to read it in my language. | One click on the "译" button translates the whole page: the browser masks code, paths, commands, URLs, identifiers, version numbers, hashes, digits and product names as `⟦n⟧` placeholders, the host translates the prose with your current session's model route, and the browser restores the placeholders into the original text nodes. | It touches nothing outside the rendering layer — no session-log writes, no workspace file changes, no translations written to disk; no OCR for images, Canvas or PDF previews; and it does not replace the GUI's 8 built-in locales. |
| Does it spend my own model quota? | Yes: only the masked prose goes to the `provider` / `model` you configure, and `maxSegments`, `maxChars`, `timeoutMs` and `reasoningEffort` bound the cost; the same source segment (same target language) is translated once and cached in browser `localStorage` (up to 600 entries). | The plugin bundles no key and no provider, and never reads or stores credentials; with no usable route the button shows the reason (e.g. `no model route: ...`) and the page is left untouched. |
| What if the model loses, changes or adds a placeholder? | That segment falls back to the original text and is reported as failed instead of writing half a placeholder into the page; the fallback is per segment, so the rest of the batch keeps its translation. | It does not guess a placeholder position or silently drop one, and does not promise flicker-free re-rendering (React may write the source back; an extremely short flicker is possible). |
| Can I get the original back? | Yes: click "原文" to restore the page; the original stays in memory and translations live only in the current DOM and the browser cache. | It does not change what the model actually said — the session record always keeps the original text. |

## Known limitations

- Translation happens at the render layer. When React re-renders a node it writes the original back; the MutationObserver re-applies the cached translation without another model call. A brief flicker is possible.
- Streaming text keeps changing, so the plugin translates after a 350 ms quiet period; long streaming replies get their translation a little later.
- No OCR for images, Canvas or PDF previews.
- Hidden elements (`display:none` popovers) are walked too, so a popover opens already translated without another model call.
- The GUI itself already ships eight locales (en / zh / ja / es / fr / de / ru / pt); this plugin translates **content** and English copy from third-party plugins, and does not replace the built-in locale system.

## Development

```sh
pnpm install
pnpm test        # 36 cases: masking/restore, placeholder checks, batching, route resolution, jsdom DOM behaviour, descriptor parity
pnpm run lint
```

Layout:

- `index.mjs` — host entry (Config + service mount)
- `lib/service.mjs` — the `translatePage` Typert service (status / translate)
- `lib/engine.mjs` — prompt, batching, parsing, placeholder verification (no cordis, no DOM; unit-tested)
- `lib/wire.mjs` — the invocation descriptors shared by both faces
- `typert.host.mjs` — host Typert manifest
- `client/index.js` — hand-written client bundle: DOM walk, masking, cache, floating control

![dsh-translate test suite: a real pnpm test run — 32 tests pass, 0 fail, in 4.6 s](https://raw.githubusercontent.com/PerryLink/dsh-translate/main/docs/assets/dsh-translate-demo.gif)

*Illustrative mockup — frames rendered from the real command output; not a screenshot.*

*Animated: the real `pnpm test` run in this checkout on 2026-11-21, replayed through Node's TAP reporter — 32 tests, 0 failures, 4.6 s, no network. The count in the Development snippet above is the suite as it stood when that line was written; this replay is the current output.*

## License

Apache-2.0. A community plugin; not affiliated with DeepSeek.

## Compatibility

- DeepSeek Harness: `dsh-v0.3.0-rc.4` (verified 2026-12-18)
- Node and runtime requirements: see `package.json#engines`; host contract in `docs/compatibility.md`


## Family & thanks

<details>
<summary>Expand all plugins</summary>

| Plugin | Status |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 FROZEN — see the repo README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRED — see the repo README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 FROZEN — see the repo README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 FROZEN — see the repo README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 FROZEN — see the repo README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 FROZEN — see the repo README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 FROZEN — see the repo README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 FROZEN — see the repo README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 FROZEN — see the repo README |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 FROZEN — see the repo README |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 FROZEN — see the repo README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 FROZEN — see the repo README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRED — see the repo README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRED — see the repo README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
