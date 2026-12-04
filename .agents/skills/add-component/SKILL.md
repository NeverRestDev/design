---
name: add-component
description: Use when adding or changing a NeverRest UI component — CSS in packages/css, its Angular wrapper in packages/angular, and its example on the guide site.
---

# Add a component

Styles live only in `@neverrestdev/css`; Angular adds behavior and a11y (ADR 0003). Use `badge` as the reference.

1. **CSS:** `packages/css/src/components/<name>.css`, everything inside `@layer nr { }`, classes `nr-<name>` and modifiers `nr-<name>--<variant>`, semantic tokens only (`--nr-color-surface`, never `--nr-color-night-800`). Import it in `packages/css/src/index.css` and list the classes in `packages/css/test/css.test.mjs`.
2. **Angular:** secondary entry point `packages/angular/<name>/` with `ng-package.json`, `src/<name>.ts`, `src/public-api.ts`, `src/<name>.spec.ts`.
   - Standalone, signal `input()`/`output()`, OnPush, `inject()`, `@if`/`@for`, zoneless-safe.
   - Apply classes via `host: { '[class]': … }`; no `styles`/`styleUrl` (a test enforces this).
   - Call `warnIfStylesMissing(inject(DOCUMENT))` from `@neverrestdev/angular/core`.
   - Prefer an attribute directive on native elements (`nrButton`) over wrapping them.
   - One rendering test asserting the applied classes.
3. **Docs:** add an entry to `apps/docs/src/pages/build/components.astro` with `html` (plain `nr-` classes) and `angular` snippets, and describe usage in `guidelines/components.md`.
4. Look up Angular APIs with the context7 MCP server.
5. `mise run lint && mise run test`, then `pnpm changeset` (minor for `@neverrestdev/css` and `@neverrestdev/angular`).
