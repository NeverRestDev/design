# Architecture

The NeverRest brand, defined once in Markdown and tokens, shipped to people (guide site, brand kit), developers (packages) and agents (skill, `llms.txt`). The original design is in `docs/superpowers/specs/2026-12-02-neverrest-design-system-design.md`; this file is the current state.

## Layout

| Path | What | Published as |
|---|---|---|
| `guidelines/*.md` | Brand content, one topic per file. Source of truth for content | Guide site, raw `.md`, agent skill |
| `tokens/*.json` | DTCG tokens. Only source for values | via `@neverrestdev/tokens` |
| `packages/tokens` | Style Dictionary build: CSS variables, Tailwind v4 theme, TS constants | `@neverrestdev/tokens` |
| `packages/css` | Framework-free components, `nr-` classes in `@layer nr` | `@neverrestdev/css` |
| `packages/angular` | Angular components, one secondary entry point each | `@neverrestdev/angular` |
| `packages/assets` | Logo, mascots, planets, backgrounds, fonts | `@neverrestdev/assets` |
| `apps/docs` | Starlight guide site, reads `guidelines/` directly | brand.never-rest.ch (Cloudflare Pages) |
| `skills/neverrest-brand` | Generated agent index: task → guideline file | Claude plugin via `.claude-plugin/` |
| `scripts/` | `token-blocks.mjs` (fill/check token blocks), `skill-index.mjs` (generate/check the skill) | — |

## Flow

```
tokens/*.json ──► packages/tokens ──► packages/css ──► packages/angular
      │                                     │
      └──► token blocks in guidelines/*.md  └──► apps/docs ◄── packages/assets
                    │
                    └──► skills/neverrest-brand/SKILL.md (index from frontmatter)
```

- Dependencies point one way: `tokens → css → angular` ([ADR 0003](adr/0003-one-way-layering.md)). `assets` is independent; `apps/docs` consumes everything.
- Guidelines never contain hand-written values; `mise run gen` fills `<!-- tokens:<id> -->` blocks from `tokens/` ([ADR 0002](adr/0002-tokens-only-source-of-values.md)). Block ids are defined in `scripts/token-blocks.mjs`.
- Agents load only the skill index and open single guideline files on demand ([ADR 0001](adr/0001-markdown-source-agent-index.md)).

## Release

- Changesets version the four packages. Merging to `main` opens a "Release packages" PR; merging that publishes to GitHub Packages under `@neverrestdev` (conventions ADR 0001). Installing needs a token with `read:packages`.
- Every push to `main` deploys `apps/docs` to Cloudflare Pages (secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).

## Open

Brand content questions (vector logo, language policy, conflicting colors) live in `guidelines/open-decisions.md`.
