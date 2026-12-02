# NeverRest Design — agent rules

This repo defines the NeverRest brand and ships it as guidelines, tokens, CSS, Angular components, assets, a guide site and an agent skill.

## Sources of truth

- `guidelines/*.md` — brand content, one topic per file. Frontmatter `title`, `summary`, `audience`, `status` is required.
- `tokens/*.json` — the only place for values (hex, font names, role colors). Never hand-write a value in a guideline; use a token block `<!-- tokens:<id> -->…<!-- /tokens -->`.
- After editing guidelines or tokens run `pnpm sync` (fills token blocks, regenerates `skills/neverrest-brand/SKILL.md`). CI runs `pnpm check`.

## Layering

- `tokens → css → angular`, one way. `assets` is independent; `apps/docs` consumes everything.
- Components use semantic tokens only (`--nr-color-surface`), never primitives (`--nr-color-night-800`).
- All package CSS lives in `@layer nr`; classes are prefixed `nr-`.
- Angular components carry no visual styles; they apply `@neverrest/css` classes.

## Angular

Standalone, signal `input()`/`output()`, OnPush, `inject()`, `@if`/`@for`, zoneless-safe. No NgModules.

## Workflow

- Node 22 (`.nvmrc`), pnpm. `pnpm build`, `pnpm test`, `pnpm check`.
- Every change to a published `@neverrest/*` package needs a changeset (`pnpm changeset`).
- Specs and plans live in `docs/superpowers/`.
