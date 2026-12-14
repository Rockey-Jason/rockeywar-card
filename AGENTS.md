# AI Agent Instructions — ROCKEY WAR CARD

Read README.md and this file before changing code. Follow the shared DORI Professional Development System proposed in https://github.com/Rockey-Jason/doldol-site/pull/75; the explicitly locked game rules below remain authoritative.

## Product invariants
- Preserve the core loop: composition, battle, purchase, next composition.
- Preserve deck/field limits, finite piles, leader selection, turn order, victory conditions, and all explicitly locked status-effect, revival, purchase, and cooldown rules in README.
- Do not silently change card balance, character abilities, status stacking, or round timing during UI work.
- Preserve existing save formats, multiplayer behavior, and account/data contracts.
- Do not expose secrets or add paid infrastructure without explicit authorization.

## Workflow and verification
- Inspect rules engine, state transitions, UI, tests, package scripts, and CI before editing.
- Work on a feature branch with focused, reversible changes.
- Run existing engine tests and applicable browser/build checks; add regression tests for modified rules.
- Validate setup, combat, purchase, round progression, victory, error states, and responsive controls.
- Distinguish automated browser checks from real multi-user network and device tests.

## Quality bar
Prioritize clear card readability, strong information hierarchy, understandable status/cooldown feedback, consistent visual assets, accessible controls, smooth but non-blocking animation, and mobile usability. No dead controls or unsupported claims.
