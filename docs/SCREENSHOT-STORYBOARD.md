# dsh-translate Screenshot Storyboard

## Existing Visual Assets (Preserved)

1. `docs/assets/dsh-translate-page-control-2026-12-13.png`
   - Real DSH Web GUI screenshot showing `dsh-translate` enabled in an isolated profile with the floating bottom-right translate toggle (`译`).
2. `docs/assets/dsh-translate-flow-v5-light.svg`
   - Light-theme architecture diagram illustrating DOM placeholder masking (`⟦n⟧`), batched host model routing via `translatePage`, and verified DOM write-back.
3. `docs/social-preview.png`
   - Repository social preview card.

## Planned Supplementary Captures (Optional Future Refresh)

| Shot | Scene | Key Callouts | Target File |
|---|---|---|---|
| Shot 1 | Before/after split on a mixed English prose + code block + CLI command reply | Prose translated cleanly; `code`/`pre`, file paths, and flags preserved verbatim | `docs/assets/dsh-translate-before-after.png` |
| Shot 2 | Floating button toggled to restore state (`原文`) with status tooltip | One-click restore and active route/cache indicator | `docs/assets/dsh-translate-restore-state.png` |
| Shot 3 | Plugin settings drawer showing `provider`/`model`, `reasoningEffort: "off"`, and `glossary` | Explicit low-cost route and custom protected terms | `docs/assets/dsh-translate-config-panel.png` |

## Capture Guidelines

- Resolution: `1440x900` light theme, sanitized profile, no personal tokens or local paths.
- Keep existing `docs/assets/` files untouched until explicitly replaced.
