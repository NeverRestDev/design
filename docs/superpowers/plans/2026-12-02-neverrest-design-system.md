# NeverRest Design System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the NeverRest brand system repo: Markdown guidelines as source of truth, tokens, CSS + Angular + assets packages, a Starlight guide site, and an agent skill — seeded with the v0 brand.

**Architecture:** pnpm monorepo. `guidelines/*.md` (content) and `tokens/*.json` (values) are the only sources; everything else is generated or consumes them. Packages depend one-way `tokens → css → angular`; `assets` is independent. Small Node scripts in `scripts/` generate token blocks and the skill index and have `--check` modes for CI.

**Tech Stack:** Node 22, pnpm 10, TypeScript strict, Style Dictionary 4, sharp, Angular 21 + ng-packagr + Vitest, Astro Starlight, Changesets, GitHub Actions, Cloudflare Pages.

**Spec:** `docs/superpowers/specs/2026-12-02-neverrest-design-system-design.md`

## Global Constraints

- Repo public at `github.com/NeverRestDev/neverrest-design`; npm scope `@neverrest` (public npm, org exists); all packages `"publishConfig": { "access": "public" }`.
- Node 22 (`.nvmrc`), pnpm workspaces, TypeScript `strict: true`.
- Values (hex, font names, role colors) live only in `tokens/`. Guideline Markdown never hand-writes them; it uses token blocks `<!-- tokens:<id> -->…<!-- /tokens -->`.
- CSS custom property prefix `--nr-`; CSS class prefix `nr-`; all package CSS inside `@layer nr`.
- Components (CSS and Angular) use semantic tokens only, never primitives.
- Angular: standalone, signal `input()`/`output()`, `ChangeDetectionStrategy.OnPush`, `inject()`, `@if/@for`, zoneless-safe; no visual styles in Angular components.
- Dark theme only.
- Agent skill `SKILL.md` ≤ 40 lines, generated table; instructs agents to read only needed files and never copy brand content into memory.
- Pixel art is scaled nearest-neighbour only.
- Site at `brand.never-rest.ch` on Cloudflare Pages; publishes `llms.txt` and raw guideline `.md` at `/guidelines/<name>.md`.

## Review Focus

1. A guideline added without `summary`/`title` → build fails loudly (not a skill row with "undefined"). Test in Task 3.
2. A token renamed or removed → stale token blocks and dangling `var(--nr-…)` references fail CI instead of rendering empty. Tests in Task 3 and Task 6.
3. Pixel art scaled with smoothing → blurred brand assets. Test in Task 5 asserts no new colors appear after upscaling.
4. Angular consumer forgets `@neverrestdev/css` → unstyled components silently. `@neverrestdev/css` is a `peerDependency` (pnpm warns) and the package README's first line says to import it; test in Task 7 checks package.json.
5. Skill references a path that the plugin install or site doesn't serve → agent opens nothing. Test in Task 8 asserts every referenced file exists; Task 9 asserts `/guidelines/<name>.md` exists in site output for every guideline.

---

## File Structure

```
package.json, pnpm-workspace.yaml, .nvmrc, tsconfig.base.json, .changeset/config.json
AGENTS.md, CLAUDE.md (contains "@AGENTS.md")
tokens/{color,typography,space,radius,motion,discord}.json
scripts/lib/load-tokens.mjs        read+resolve tokens/ (shared)
scripts/lib/guidelines.mjs         read guidelines + frontmatter, validate
scripts/token-blocks.mjs           fill/check token blocks in guidelines
scripts/skill-index.mjs            generate/check skills/neverrest-brand/SKILL.md
scripts/tests/*.test.mjs           node --test
guidelines/*.md
packages/tokens/{package.json,sd.config.mjs,test/*.test.mjs}
packages/assets/{package.json,src/**,build.mjs,fonts.css,test/*.test.mjs}
packages/css/{package.json,src/**,build.mjs,test/*.test.mjs}
packages/angular/{package.json,ng-package.json,<component>/**}
apps/docs/**
skills/neverrest-brand/SKILL.md, .claude-plugin/{marketplace.json,plugin.json}
.github/workflows/{ci.yml,release.yml}
```

---

### Task 1: Workspace scaffold

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml` (`packages/*`, `apps/*`), `.nvmrc` (`22`), `tsconfig.base.json`, `.changeset/config.json`, `AGENTS.md`, `CLAUDE.md`
- Modify: `.gitignore` (add `.changeset/*.tmp`, `coverage/`)

**Interfaces:**
- Produces root scripts: `build` (`pnpm -r build`), `test` (`node --test scripts/tests && pnpm -r test`), `check` (`node scripts/token-blocks.mjs --check && node scripts/skill-index.mjs --check`), `sync` (`node scripts/token-blocks.mjs && node scripts/skill-index.mjs`). Later tasks add the scripts these call.

- [ ] **Step 1:** Write root `package.json` (`"private": true`, `"packageManager": "pnpm@10"`, `"engines": {"node": ">=22"}`, scripts above, devDeps `@changesets/cli`, `typescript`).
- [ ] **Step 2:** `pnpm changeset init`; set `"access": "public"`, `"baseBranch": "main"`, ignore `docs` app.
- [ ] **Step 3:** Write `AGENTS.md`: sources of truth (guidelines/tokens), never hand-write values, run `pnpm sync` after editing guidelines/tokens, layering rule, add a changeset for package changes, Angular conventions from Global Constraints. `CLAUDE.md` = `@AGENTS.md`.
- [ ] **Step 4:** Run `pnpm install`. Expected: success, lockfile created.
- [ ] **Step 5:** Commit `chore: scaffold pnpm workspace`.

### Task 2: Tokens

**Files:**
- Create: `tokens/*.json`, `scripts/lib/load-tokens.mjs`, `packages/tokens/{package.json,sd.config.mjs}`, `packages/tokens/test/build.test.mjs`

**Interfaces:**
- Produces `loadTokens(): Promise<Record<string, {value: string, type: string, path: string[], description?: string}>>` (flat, keyed by dot path, aliases resolved) in `scripts/lib/load-tokens.mjs`.
- Produces package exports: `@neverrestdev/tokens/tokens.css`, `/tailwind.css`, `/tokens.json`, `.` → `dist/tokens.js` + `dist/tokens.d.ts`.
- CSS var naming: path joined with `-`, prefixed: `color.text-muted` → `--nr-color-text-muted`. Tailwind: `@theme { --color-nr-surface: …; --font-nr-display: …; }`.

Token values (DTCG `$value`/`$type`):

| Path | Value |
|---|---|
| `color.night.900` | `#080a13` |
| `color.night.800` | `#10121f` |
| `color.ink` | `#f4f3f8` |
| `color.mist` | `#a0a0b4` |
| `color.violet` | `#b5a1fc` |
| `color.cyan` | `#64e7ee` |
| `color.orange` | `#ff7757` |
| `color.lime` | `#c3d998` (description: "open decision: not core") |
| `color.line` | `rgba(179,180,219,.16)` |
| `color.bg` | `{color.night.900}` |
| `color.surface` | `{color.night.800}` |
| `color.text` | `{color.ink}` |
| `color.text-muted` | `{color.mist}` |
| `color.border` | `{color.line}` |
| `color.accent.primary` / `secondary` / `highlight` | violet / cyan / orange |
| `font.display` / `body` / `mono` | `"Barlow Condensed"` / `"Space Grotesk"` / `"Space Mono"` (each with fallback stack) |
| `font.weight.display` | `800` |
| `discord.role.admin/moderator/supporter/developer/birthday/booster/lol/cosmo` | `#ff0076/#ff00d8/#a54aff/#2a74ff/#f7c249/#01f37a/#c4a15b/#e3502b` |

Primitives = `color.night.*`, `ink`, `mist`, `violet`, `cyan`, `orange`, `lime`, `line`; add `"nr.tier": "primitive"` or `"semantic"` in `$extensions` on each. Space/radius/motion scales are the builder's call.

- [ ] **Step 1: Write failing test** `packages/tokens/test/build.test.mjs` (node --test, runs after build):
  - `tokens.css` contains `--nr-color-bg: #080a13;` and `--nr-color-accent-highlight: #ff7757;`
  - `tailwind.css` starts with `@theme` and contains `--color-nr-surface: #10121f;`
  - `tokens.json` `discord.role.cosmo === "#e3502b"`
  - `loadTokens()` resolves `color.text` to `#f4f3f8` and returns tier for each token
- [ ] **Step 2:** Run `pnpm --filter @neverrestdev/tokens test`. Expected: FAIL (no dist).
- [ ] **Step 3:** Write token JSON, `load-tokens.mjs`, and `sd.config.mjs` (Style Dictionary 4, platforms `css`, `tailwind` (custom format), `js` with `typescript/es6-declarations`). Package `build` = `style-dictionary build --config sd.config.mjs`.
- [ ] **Step 4:** Build + test. Expected: PASS.
- [ ] **Step 5:** Commit `feat(tokens): v0 tokens and build`.

### Task 3: Guideline tooling (token blocks + validation)

**Files:**
- Create: `scripts/lib/guidelines.mjs`, `scripts/token-blocks.mjs`, `scripts/tests/token-blocks.test.mjs`, `scripts/tests/guidelines.test.mjs`

**Interfaces:**
- Consumes: `loadTokens()`.
- Produces `readGuidelines(dir = 'guidelines'): Promise<Array<{file: string, name: string, title: string, summary: string, audience: ('everyone'|'dev')[], status: 'v0'|'settled', body: string}>>` — throws `Error("<file>: missing <field>")` on missing/invalid frontmatter. Sorted by an optional `order` frontmatter number, then name.
- Produces `renderBlock(id: string, tokens): string` and `syncText(text: string, tokens): string` in `scripts/token-blocks.mjs`. Block ids: `color.core` (primitives table: name, swatch-free hex, role), `color.semantic` (semantic → primitive → hex), `typography.families` (role, family, weight), `discord.roles` (role, hex). Tables are Markdown. Unknown id → throws `Error("unknown token block: <id>")`.
- CLI: `node scripts/token-blocks.mjs` rewrites files; `--check` exits 1 listing stale files.

- [ ] **Step 1: Write failing tests:**
  - `syncText` replaces content between `<!-- tokens:discord.roles -->` and `<!-- /tokens -->` with a table containing `| cosmo | #e3502b |`; text outside the markers is unchanged; running twice is idempotent.
  - unknown block id throws `unknown token block: nope`.
  - `--check` on a fixture dir with a stale block exits 1; on a synced one exits 0.
  - `readGuidelines` on a fixture missing `summary` throws `missing summary`.
- [ ] **Step 2:** Run `node --test scripts/tests`. Expected: FAIL.
- [ ] **Step 3:** Implement (frontmatter via `gray-matter`).
- [ ] **Step 4:** Run tests. Expected: PASS.
- [ ] **Step 5:** Commit `feat: guideline token blocks and validation`.

### Task 4: Guidelines v0 content

**Files:**
- Create: `guidelines/{index,voice,language,color,typography,logo-and-mascots,imagery,discord,components,open-decisions}.md`

**Interfaces:**
- Consumes: frontmatter schema and block ids from Task 3.

Content sources (clone shallow): `NeverRestDev/neverrest-website` (`index.html`, `labels.js`, `style.css`, `llms.txt`) and `NeverRestDev/neverrest-docs` (`NeverRest/Ecosystem/Discord/Roles.md`). Use the spec's v0 table for what each file covers. Rules:
- English. Quote real site lines as examples (taglines: "Come for the game. Stay for the people.", "Swiss roots. Cosmic company.", "A little space. For everyone.").
- `voice.md`: do/don't list, HUD label pattern (`01 / COMMUNITY`, all caps Space Mono), humor examples, Swiss-German quotes only as community voice.
- `color.md` uses blocks `color.core` + `color.semantic`; `typography.md` uses `typography.families`; `discord.md` uses `discord.roles`.
- Open decisions as `:::caution[Open decision]` asides, each also listed in `open-decisions.md`: Cosmo orange `#ff7757` vs `#e3502b`; Discord role palette vs core; no vector logo/wordmark; language policy (EN site vs de-CH webapp); `lime` not core.
- `components.md` `audience: [dev]`; everything else `[everyone]`. `summary` written as "what + when to read it" (it feeds the agent index).

- [ ] **Step 1:** Write the files with empty token blocks.
- [ ] **Step 2:** Run `node scripts/token-blocks.mjs`, then `pnpm check` (skill-index part may not exist yet — run `node scripts/token-blocks.mjs --check`). Expected: exit 0.
- [ ] **Step 3:** Commit `docs: v0 brand guidelines`.

### Task 5: Assets package

**Files:**
- Create: `packages/assets/{package.json,build.mjs,fonts.css}`, `packages/assets/src/{logo,mascots,planets,backgrounds,fonts}/…`, `packages/assets/test/assets.test.mjs`

**Interfaces:**
- Produces: `@neverrestdev/assets/fonts.css` (`@font-face` for the three families with relative `./fonts/*.woff2` URLs, `font-display: swap`); `dist/<group>/<name>-<size>.{png,webp}` for sizes `64,128,256,512,1024`; `dist/favicon/{favicon.ico,icon-192.png,icon-512.png,apple-touch-icon.png}` from `logo`; `dist/manifest.json` listing every asset `{group, name, files: [{size, format, path}]}` (consumed by Task 9).
- Fonts.css lives here, not in `@neverrestdev/css` (keeps font URLs relative; my call, deviation from spec wording).

Source mapping from website `assets/source/`: `Logo.png` → `logo/logo.png`; `astronaut.png`, `cosmo.png` → `mascots/`; planet PNGs (Mercury…Andromeda, MilkyWay, earth, mars, saturn) → `planets/` lowercased; fonts + OFL files → `src/fonts/`. Skip `assets/inspiration/`.

- [ ] **Step 1: Write failing tests:**
  - every `src/**/*.png` has all 5 sizes × 2 formats in `dist`
  - upscaling `mascots/cosmo` to 1024 introduces no colors absent from the source (compare raw RGBA palettes via sharp; allow alpha-0 pixels)
  - `manifest.json` entries match files on disk
  - `fonts.css` URLs all resolve to existing files
- [ ] **Step 2:** Run `pnpm --filter @neverrestdev/assets test`. Expected: FAIL.
- [ ] **Step 3:** Implement `build.mjs` with sharp (`kernel: 'nearest'`, `fit: 'contain'`, transparent background); `files` in package.json = `dist`, `src/fonts`, `fonts.css`.
- [ ] **Step 4:** Build + test. Expected: PASS.
- [ ] **Step 5:** Commit `feat(assets): v0 asset package`.

### Task 6: CSS package

**Files:**
- Create: `packages/css/package.json`, `packages/css/src/{index.css,base/reset.css,base/typography.css}`, `packages/css/src/components/{button,card,badge,field,eyebrow,section-heading}.css`, `packages/css/build.mjs`, `packages/css/test/css.test.mjs`

**Interfaces:**
- Consumes: `@neverrestdev/tokens/tokens.css` (dependency), `@neverrestdev/assets/fonts.css` (peer, documented).
- Produces exports `@neverrestdev/css` → `dist/neverrest.css` (bundled with lightningcss), `@neverrestdev/css/components/*.css`, `@neverrestdev/css/base/*.css` (source files).
- Class contract (Angular in Task 7 relies on exactly these):
  - `.nr-button` + `.nr-button--primary|--secondary|--ghost`
  - `.nr-card`
  - `.nr-badge` + `.nr-badge--violet|--cyan|--orange|--neutral`
  - `.nr-field`, `.nr-field__label`, `.nr-field__hint`, `.nr-field__error`, `.nr-input` (invalid via `[aria-invalid="true"]`)
  - `.nr-eyebrow` (Space Mono, uppercase, letter-spaced)
  - `.nr-section-heading`, `.nr-section-heading__eyebrow`, `.nr-section-heading__title` (Barlow Condensed 800, uppercase)
- Visuals derived from website `style.css` equivalents (builder's call).

- [ ] **Step 1: Write failing tests:**
  - every `var(--nr-…)` in `src/**` exists in tokens `tokens.css`
  - no `src/components/**` file references a primitive token var (tier from `loadTokens()`)
  - every rule in `src/**` sits inside `@layer nr` (parse with lightningcss/postcss)
  - every class in the contract above appears in `dist/neverrest.css`
- [ ] **Step 2:** Run tests. Expected: FAIL.
- [ ] **Step 3:** Implement CSS + `build.mjs`.
- [ ] **Step 4:** Build + test. Expected: PASS.
- [ ] **Step 5:** Commit `feat(css): v0 base and components`.

### Task 7: Angular package

**Files:**
- Create: `packages/angular/{package.json,ng-package.json,tsconfig.lib.json,tsconfig.spec.json}`, entry points `packages/angular/{button,card,badge,form-field,eyebrow}/{ng-package.json,src/public-api.ts,src/*.ts,src/*.spec.ts}`, `packages/angular/README.md`, root `angular.json`

**Interfaces:**
- Consumes: CSS class contract from Task 6.
- Produces (one secondary entry point each, `@neverrestdev/angular/<name>`):
  - `NrButton` directive, selector `button[nrButton], a[nrButton]`, `variant = input<'primary'|'secondary'|'ghost'>('primary')`, host classes `nr-button nr-button--<variant>`.
  - `NrCard` component `nr-card`, host class `nr-card`, `<ng-content>`.
  - `NrBadge` component `nr-badge`, `tone = input<'violet'|'cyan'|'orange'|'neutral'>('neutral')`.
  - `NrInput` directive `input[nrInput], textarea[nrInput]` (host class `nr-input`, auto `id` if none) + `NrFormField` component `nr-form-field` with `label = input.required<string>()`, `hint = input<string>()`, `error = input<string | null>(null)`; queries `NrInput` via `contentChild.required`, renders `<label for>` bound to input id, sets `aria-describedby` to hint/error ids and `aria-invalid="true"` when `error()` is set.
  - `NrEyebrow` component `nr-eyebrow`, `index = input<number>()`, renders `01 / ` (zero-padded 2) before projected text when set.
- `package.json`: `peerDependencies` `@angular/core ^21`, `@angular/common ^21`, `@neverrestdev/css workspace:^`. No `styles`/`styleUrl` in any component.

- [ ] **Step 1: Write failing specs** (Vitest via `@angular/build:unit-test`), one per entry point:
  - `NrButton` on `<button nrButton variant="ghost">` → classes `nr-button nr-button--ghost`
  - `NrBadge` default → `nr-badge--neutral`
  - `NrFormField` with `error="Required"` → input has `aria-invalid="true"`, `aria-describedby` contains the error element id, label `for` equals input id
  - `NrEyebrow` with `index=1` text `Community` → text `01 / Community`
  - `NrCard` projects content
  - package test: `package.json` lists `@neverrestdev/css` in `peerDependencies`; no component metadata has `styles`/`styleUrl(s)` (grep source)
- [ ] **Step 2:** Run `pnpm --filter @neverrestdev/angular test`. Expected: FAIL.
- [ ] **Step 3:** Implement; README first line: "Requires `@neverrestdev/css` and `@neverrestdev/assets/fonts.css` in your global styles."
- [ ] **Step 4:** Test + `ng build` (ng-packagr). Expected: PASS, `dist/` has 5 secondary entry points.
- [ ] **Step 5:** Commit `feat(angular): v0 components`.

### Task 8: Agent skill + plugin

**Files:**
- Create: `scripts/skill-index.mjs`, `scripts/tests/skill-index.test.mjs`, `skills/neverrest-brand/SKILL.md` (generated), `.claude-plugin/marketplace.json`, `.claude-plugin/plugin.json`

**Interfaces:**
- Consumes: `readGuidelines()`.
- Produces `renderSkill(guidelines): string`; CLI writes `skills/neverrest-brand/SKILL.md`, `--check` exits 1 if different.
- SKILL.md shape: frontmatter `name: neverrest-brand`, `description:` "Use for anything NeverRest-branded: UI, CSS/Angular components, website/Discord copy, Cosmo bot messages, embeds, banners, logos and assets." Body: 3-line rule block (read only the rows you need; values come from the files, don't guess; never store brand content in memory — at most "use the neverrest-brand skill"), then table `| Read when | File |` with `summary` and `${CLAUDE_PLUGIN_ROOT}/guidelines/<file>`, then one line each for tokens (`${CLAUDE_PLUGIN_ROOT}/tokens/` — source JSON, always present) and packages (`@neverrestdev/css`, `@neverrestdev/angular`), and fallback URL `https://brand.never-rest.ch/llms.txt`.
- `marketplace.json`: name `neverrest`, one plugin `neverrest-brand` with `source: "./"`; `plugin.json` declares `skills: ["./skills/neverrest-brand"]`.

- [ ] **Step 1: Write failing tests:** every guideline appears as a row; output ≤ 40 lines with the 10 v0 guidelines; every referenced `${CLAUDE_PLUGIN_ROOT}/…` path exists in repo; `--check` exits 1 after adding a fixture guideline.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement, run `node scripts/skill-index.mjs`.
- [ ] **Step 4:** Tests pass; `pnpm check` exits 0. Manually: `claude plugin validate .` (if available) passes.
- [ ] **Step 5:** Commit `feat: neverrest-brand agent skill and plugin marketplace`.

### Task 9: Docs site (Starlight)

**Files:**
- Create: `apps/docs/{package.json,astro.config.mjs,src/content.config.ts}`, `apps/docs/src/components/{TokenSwatches.astro,TypeSpecimen.astro,Example.astro,AssetGrid.astro}`, `apps/docs/src/pages/{downloads.astro,guidelines/[name].md.ts}`, `apps/docs/src/content/docs/{index.mdx,build/*.mdx}`, `apps/docs/test/site.test.mjs`

**Interfaces:**
- Consumes: `guidelines/` (via `glob({ base: '../../guidelines', pattern: '*.md' })` loader in the `docs` collection), `@neverrestdev/tokens/tokens.json`, `@neverrestdev/css`, `@neverrestdev/assets` `manifest.json` + `fonts.css`.
- Sidebar groups (spec order): Brand (index, voice, language), Visual (color, typography, logo-and-mascots, imagery), Channels (discord), Build (components, packages pages under `src/content/docs/build/`), Open decisions.
- Site theme: Starlight custom CSS mapping `--sl-color-*` to `--nr-*`, fonts from assets. Dark only (disable theme toggle).
- `Example.astro`: renders HTML slot live + shows CSS and Angular snippets in tabs.
- `/downloads`: `AssetGrid` from manifest; zip `neverrest-brand-kit.zip` built at build time (`archiver`) with logo, mascots, planets, fonts + OFL.
- `/guidelines/<name>.md`: endpoint returning raw guideline file, `content-type: text/markdown`.
- `llms.txt` via `starlight-llms-txt`.
- `site: 'https://brand.never-rest.ch'`.

- [ ] **Step 1: Write failing test** (runs on `dist/`): `llms.txt` exists and lists every guideline title; `/guidelines/<name>.md` exists for every guideline and equals the source file; color page HTML contains `#080a13`; `/downloads/index.html` links `neverrest-brand-kit.zip` and the zip exists; components page contains `class="nr-button nr-button--primary"`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `pnpm --filter docs build && pnpm --filter docs test`. Expected: PASS. `pnpm --filter docs dev` and eyeball color, voice, components, downloads.
- [ ] **Step 5:** Commit `feat(docs): Starlight brand guide`.

### Task 10: CI and release

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/workflows/release.yml`, `README.md`

**Interfaces:**
- Secrets (owner sets up): `NPM_TOKEN` (npm automation token for `@neverrest`), `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Cloudflare Pages project `neverrest-brand` with custom domain `brand.never-rest.ch` (owner step).

- [ ] **Step 1:** `ci.yml` on PR + push: setup Node from `.nvmrc`, pnpm, `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm test`, `pnpm check`.
- [ ] **Step 2:** `release.yml` on push to `main`: same build, then `changesets/action` (`publish: pnpm changeset publish`, `NPM_TOKEN`), then `wrangler pages deploy apps/docs/dist --project-name neverrest-brand`.
- [ ] **Step 3:** `README.md` for humans: what this is, link to the site, how to install the agent plugin (`/plugin marketplace add NeverRestDev/neverrest-design`, `/plugin install neverrest-brand@neverrest`), package install lines, how to propose a brand change.
- [ ] **Step 4:** Add first changeset (`0.1.0` for all four packages). Push branch, open PR, CI green.
- [ ] **Step 5:** Commit `ci: build, test, release and deploy`.
