---
name: change-brand
description: Use when changing NeverRest brand content or values in this repo — editing or adding a guideline in guidelines/, changing a color, font, size or Discord role color in tokens/, or adding a token block.
---

# Change the brand

Content lives in `guidelines/*.md`, values in `tokens/*.json`. Never put a value in Markdown (ADR 0002).

## Change a value

1. Edit the token in `tokens/<group>.json` (DTCG: `$value`, `$description`). Semantic colors alias primitives; components use semantic tokens only.
2. `mise run gen`: refills every `<!-- tokens:<id> -->` block in the guidelines.
3. If a new value needs a new table, add a block builder to `BLOCKS` in `scripts/token-blocks.mjs` and place `<!-- tokens:<id> --><!-- /tokens -->` in the guideline.

## Change or add a guideline

1. Edit `guidelines/<topic>.md`. A new file is kebab-case and needs frontmatter `title`, `summary`, `audience` (`everyone` | `dev`), `status` (`v0` | `settled`), `order`.
2. `summary` says what the file covers and when to read it; the agent index is built from it.
3. Unsettled points get a `:::caution[Open decision]` aside and an entry in `guidelines/open-decisions.md`.
4. A new file needs a sidebar entry in `apps/docs/astro.config.mjs`.
5. `mise run gen`: regenerates `skills/neverrest-brand/SKILL.md`.

## Finish

1. `mise run lint && mise run test`.
2. A token change affects published packages: `pnpm changeset` (patch for value tweaks, minor for new tokens, major for removed or renamed tokens).
