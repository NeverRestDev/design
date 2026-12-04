# 0002 – Tokens are the only source of values

Status: accepted · 2026-12-02

## Context
Agents often read one guideline file in isolation, so it must show real values. Copying hex codes or sizes into Markdown creates a second source that drifts.

## Decision
- Values (colors, font names, sizes, Discord role colors) live only in `tokens/*.json` (DTCG).
- Guidelines show values through generated blocks `<!-- tokens:<id> -->…<!-- /tokens -->`, filled by `mise run gen`.
- Hand-written values outside a block (hex, `rgb()`, `rem`) fail the check.

## Consequences
- A new kind of value table needs a block definition in `scripts/token-blocks.mjs`.
- Changing a value is a token edit plus `mise run gen`, never a Markdown edit.
