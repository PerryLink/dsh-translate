# Changelog

## [Unreleased]

## [0.3.14] - 2026-12-13

### Changed

- README: add a capability table (`## 能力表` / `## Capability table` / `## Tabla de capacidades` / `## Tabela de capacidades` / `## क्षमता तालिका`) in all five languages — full-page translation and masking, the cost and privacy knobs, the placeholder-loss fallback and returning to the original, each with what the plugin does not do; the two README version stamps are synced to this release. No code/API change.

## [0.3.13] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.3.12] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.3.11] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.3.10] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.3.9] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.3.8] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.3.7] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.3.5] - 2026-11-09

### Changed

- Re-release from the 0.3.4 tree to attach SLSA provenance via npm trusted publishing.
- Added `repository`/`homepage`/`bugs` metadata, required for npm provenance validation.
  No runtime change.

## [0.3.4] - 2026-11-09

### Fixed

- Command masking now protects a command with a known subcommand (`npm test`, `git status`,
  `curl https://...`) before the bare product-term rule, without swallowing ordinary prose after
  a command word. Adds regression tests.

## [0.3.3] - 2026-11-09

### Fixed

- All five README editions now state that hidden elements are translated when they become visible,
  matching the implementation (repo `57de189`). No runtime change.

## [0.3.2] - 2026-11-08

### Added

- Five-language READMEs: the Spanish, Brazilian Portuguese and Hindi editions are full translations of the
  English source, and every edition now carries the language switcher. No runtime change.

## [0.3.1] - 2026-11-08

### Changed

- Document the 0.2.x migration explicitly in both READMEs: `dsh-translate` 0.3.0+ is the full-page translator;
  the former vendor-parameter + JSON-repair plugin is `dsh-param-repair`, and old config keys are ignored
  rather than rejected.

### Fixed

- README test count matches the repository again (21 cases).
## [0.3.0] - 2026-11-08

### Added

- **Full-page translation driven by the user's own model route.** The browser half walks the rendered DOM, masks code, paths, commands, identifiers, versions, hashes, numbers and product names into `⟦n⟧`, and sends the remaining prose to the `translatePage` Typert service; the host half resolves the route from the newest live `request/header` (or an explicit `provider`/`model` pair) and calls `ctx.llm.stream`.
- **Display-only by construction.** No session event, no workspace write, no on-disk translation cache: originals stay in memory, the floating control restores the page, and translations are cached in browser `localStorage` (600 entries).
- **Fail-closed merging.** A translation that loses, renumbers or invents a placeholder keeps its original text; a segment with no prose left is never sent. The render-layer mutation observer re-applies cached translations after React re-renders without calling the model again.
- **Bounded calls.** `maxSegments` (40), `maxChars` (6000) and `timeoutMs` (60000) bound every model call; the glossary keeps extra product names verbatim.
- Hand-written client bundle (no build step) with a Typert descriptor parity test, plus jsdom coverage for the DOM engine.

### Known limits

- Render-layer translation can flicker when React re-renders a node; streaming text is translated after a 350 ms quiet period.
- Images, Canvas and PDF previews are not OCR'd; hidden elements are translated when they become visible.
