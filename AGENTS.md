# NeverRest Design — agent rules

This repo defines the NeverRest brand and ships it as guidelines, tokens, CSS, Angular components, assets, a guide site and an agent skill.

## Read first

- `docs/architecture.md`: layout, build flow and release. Read it before any structural change.
- `docs/adr/`: why things are the way they are; cross-repo decisions live in the `conventions` repo. Record a new decision as a new ADR, superseding rather than editing.
- `docs/agents.md`: how agents and tools are set up for this repo.

## Sources of truth

- `guidelines/*.md`: brand content, one topic per file. Frontmatter `title`, `summary`, `audience`, `status` is required.
- `tokens/*.json`: the only place for values (hex, font names, role colors). Never hand-write a value in a guideline; use a token block `<!-- tokens:<id> -->…<!-- /tokens -->`.
- After editing guidelines or tokens run `mise run gen` (fills token blocks, regenerates `skills/neverrest-brand/SKILL.md`). `mise run lint` fails when they're stale.
- `skills/neverrest-brand/` is the skill this repo ships to other projects. Skills for working in this repo live in `.agents/skills/`.

## Layering

- `tokens → css → angular`, one way. `assets` is independent; `apps/docs` consumes everything.
- Components use semantic tokens only (`--nr-color-surface`), never primitives (`--nr-color-night-800`).
- All package CSS lives in `@layer nr`; classes are prefixed `nr-`.
- Angular components carry no visual styles; they apply `@neverrestdev/css` classes.

## Angular

Standalone, signal `input()`/`output()`, OnPush, `inject()`, `@if`/`@for`, zoneless-safe. No NgModules.

## Rules

- Every change to a published `@neverrestdev/*` package needs a changeset (`pnpm changeset`).
- Look up library and framework APIs (Angular, Astro/Starlight, Style Dictionary) with the context7 MCP server rather than from memory.
- Code, docs and commits are in English. Commit subjects are short imperatives ("Add badge tones").
- Specs and plans live in `docs/superpowers/`.

## Commands

Toolchain and tasks live in `mise.toml` (`mise tasks` lists them). Every ecosystem repo shares the same task names: `setup`, `dev`, `test`, `lint`, `gen`. Here `build` builds all packages and the site, and `test` builds first.
