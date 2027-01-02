# dsh-translate — Display-Layer Full-Page Translation for DSH Web GUI

> Translate the whole rendered interface into your language with your own DSH model—while keeping code, paths, commands, and product names untouched.

## Quick Install

```sh
dsh plugin --profile web add dsh-translate
```

## Who It Is For

- Developers reading multilingual conversations or third-party plugin UIs who want prose translated without corrupting code blocks, CLI flags, or file paths.
- Users who prefer reusing their existing DSH model route instead of managing another external translation API key.
- Teams needing a strictly display-only layer that never mutates session logs or workspace files and toggles back to original text in one click.

## Highlights

- **Placeholder Masking for Protected Spans**: Masks `code`/`pre` blocks, file paths, shell commands, URLs, env vars, identifiers, versions, hashes, numbers, and product names as `⟦n⟧` before translation; any segment with altered or missing placeholders automatically falls back to the original text.
- **Reuses Your Own Model Route**: Defaults to the most recent `request/header` route, or lets you pin a fast low-cost `provider` / `model` pair with `reasoningEffort: "off"` by default.
- **Local Cache & Live DOM Awareness**: Keeps originals in memory for instant restore, caches translations in browser `localStorage` (up to 600 entries), waits a 350ms quiet period during streaming, and patches React re-renders via `MutationObserver`.
- **Zero Side Effects**: Never reads or stores API keys and never writes session logs or workspace files. Applies to DSH Web GUI only (not `dsh tui`).

## Getting Started

1. Run `dsh plugin --profile web add dsh-translate` and reload DSH Web GUI.
2. Ensure your active profile has a working `llm` route (or send one message first).
3. Click the floating translate button at the bottom-right corner; click again to restore original text.

## Key Configuration (8 Fields)

- `enabled` (default `true`): Master toggle for mounting the host service.
- `targetLang` (default `""`): Target language; blank follows Web GUI or browser locale.
- `provider` / `model` (default `""`): Optional explicit model route (set both or leave both empty).
- `maxSegments` (default `40`) & `maxChars` (default `6000`): Per-batch caps.
- `timeoutMs` (default `60000`): Per-request timeout in milliseconds.
- `reasoningEffort` (default `'off'`): Reasoning effort level for translation calls.
- `glossary` (default `[]`): Extra proper nouns or internal terms to keep verbatim.

## Visual Preview & Architecture

- ![dsh-translate floating control in DSH Web GUI](assets/dsh-translate-page-control-2026-12-13.png)
- ![dsh-translate masking and batched translation flow](assets/dsh-translate-flow-v5-light.svg)

## Compatibility & License

- DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Client `web` · License `Apache-2.0`
- Full documentation is available in `README-en.md` and `docs/configuration.md`.
