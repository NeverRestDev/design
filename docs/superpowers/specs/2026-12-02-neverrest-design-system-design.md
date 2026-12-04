# NeverRest Design System — Design (Project 1: the system)

Date: 2026-12-02
Status: draft, awaiting approval (builder check done)

## Intent

NeverRest (Swiss gaming community, Bern; Discord-centered; site never-rest.ch) has a brand that only exists implicitly in the website's CSS and copy. This repo becomes the single place that defines the brand and makes it usable — by **humans** (devs, admins, anyone making a banner or Discord post) and by **agents** (coding/writing agents in any NeverRest project).

Project 1 builds the system and seeds it with a "v0" brand extracted from what exists. Project 2 (later, separate) settles the brand content itself.

## Goals

- Markdown files in this repo are the single source of truth for the brand.
- Humans get a browsable guide site with live examples and asset downloads.
- Agents get a tiny entry point that tells them which file to open for which task; they load only what they need.
- Devs get versioned packages: tokens, a framework-free CSS library, an Angular library, assets.
- Everything in v0 traces back to something that exists today; every inconsistency is visible as an open decision.

## Non-goals

- Deciding the brand (conflicts, vector logo, language policy) — that is project 2.
- Migrating never-rest.ch or the webapp onto the packages.
- A large component set. v0 ships the basics only.
- Figma libraries, design tooling for non-code designers.

## Anti-goals (failure even if it works)

- Agent context bloat: an agent that loads the whole guide (or stores brand content in its memory) to write one Discord message.
- Two sources of truth: rules duplicated between Markdown, site, skill and code that drift apart.
- Styling defined twice: Angular components carrying their own visual CSS separate from `@neverrestdev/css`.
- A guide only developers can use.

## Constraints and existing state

- Repo will be **public** on GitHub (`NeverRestDev/neverrest-design`); folder currently empty, not yet a git repo. Guide site, assets and agent skill are public too (owner decision; the content is already public on never-rest.ch).
- Website (`NeverRestDev/neverrest-website`): static HTML/CSS/JS on Cloudflare Pages. Source of the v0 brand:
  - Colors: `--bg #080a13`, `--surface #10121f`, `--ink #f4f3f8`, `--muted #a0a0b4`, `--violet #b5a1fc`, `--cyan #64e7ee`, `--orange #ff7757`, `--line rgba(179,180,219,.16)`, extra module green `#c3d998`.
  - Fonts (self-hosted, OFL, woff2+ttf in `assets/fonts/`): Barlow Condensed 800 (display), Space Grotesk 400/700 (body), Space Mono 400 (HUD labels).
  - Copy: English UI, all copy in `labels.js`; relaxed, dry humor, space/HUD framing ("SIGNAL ACQUIRED", "01 / …", coordinates); Swiss-German community quotes.
  - Art: pixel art PNG sources in `assets/source/` (astronaut = logo, Cosmo, planets Mercury→Andromeda, MilkyWay, `Logo.png`, `logo_64x64.png`). No vector logo exists.
- Docs vault (`NeverRestDev/neverrest-docs`, Obsidian): Discord role colors (Admin `#ff0076`, Moderator `#ff00d8`, Supporter `#a54aff`, Developer `#2a74ff`, Birthday `#f7c249`, Booster `#01f37a`, LoL team `#C4A15B`, Cosmo `#e3502b`).
- Webapp (`NeverRestDev/neverrest-webapp`): Angular 21, essentially unstyled, i18n `de-CH` + `en-US`.
- Owner's Angular conventions: standalone, signals, new control flow, `inject()`, OnPush, zoneless-compatible.

## Approaches considered

- **A. Markdown source in repo → Starlight site for humans + index skill/llms.txt for agents.** Chosen. One source, two entry points; agents read single files on demand; rules reviewable in PRs. Trade-off: editing requires Git.
- **B. Site as source, agents fetch from site.** Rejected: agents depend on network; rules harder to review.
- **C. A + MCP brand server.** Rejected: service to run and maintain, unjustified at community scale.

Site tech: Astro Starlight (owner approved) over an Angular docs app — Markdown-native, built-in llms.txt support, examples render `@neverrestdev/css` directly so they match the Angular components.

## Design

### Repo layout

```
neverrest-design/
├── guidelines/                 source of truth, one topic per file
├── tokens/                     design tokens, DTCG JSON
├── packages/
│   ├── tokens/                 @neverrestdev/tokens  (build output only; source = /tokens)
│   ├── css/                    @neverrestdev/css
│   ├── angular/                @neverrestdev/angular
│   └── assets/                 @neverrestdev/assets
├── apps/docs/                  Starlight site
├── skills/neverrest-brand/     agent entry skill
├── .claude-plugin/             marketplace manifest exposing the skill
├── AGENTS.md                   rules for agents working in this repo (CLAUDE.md → symlink/import)
├── docs/superpowers/specs/     design docs
├── pnpm-workspace.yaml
└── .changeset/
```

Dependency direction is strictly one-way: `tokens → css → angular`. `assets` is independent. `apps/docs` consumes everything.

### guidelines/ (source of truth)

- One topic per file, kebab-case, each with frontmatter:
  ```yaml
  ---
  title: Voice & tone
  summary: How NeverRest sounds — relaxed, dry, space framing. Read before writing any copy.
  audience: [everyone]        # everyone | dev
  status: v0                  # v0 | settled
  ---
  ```
- `summary` is mandatory and is what the agent index and the site navigation use.
- Concrete values (hex codes, font names, role colors) are **never hand-written**: guideline files contain marked blocks (`<!-- tokens:color.core -->…<!-- /tokens -->`) that a script fills from `tokens/`. CI fails if a block is stale. Agents reading a single `.md` still see real values; tokens remain the only source for values.
- Open decisions are marked inline with a standard callout (`:::caution[Open decision]`, Starlight aside syntax) and collected in `open-decisions.md`.
- v0 files:
  | File | Content (v0, extracted from existing sources) |
  |---|---|
  | `index.md` | What NeverRest is, who it's for, pillars, taglines |
  | `voice.md` | Tone, do/don't, example lines, HUD-label style, humor |
  | `language.md` | English UI vs Swiss-German quotes vs de-CH webapp — open decision |
  | `color.md` | Core palette with usage rules; contrast notes |
  | `typography.md` | Three families, roles, scale |
  | `logo-and-mascots.md` | Astronaut logo, wordmark `NEVERREST✦`, Cosmo, usage rules |
  | `imagery.md` | Pixel art style, planets/progression set, backgrounds |
  | `discord.md` | Role colors, Cosmo bot identity, embeds, banners |
  | `components.md` | Overview of UI components, links to site examples (`audience: dev`) |
  | `open-decisions.md` | All conflicts/gaps for project 2 |
- Known open decisions to seed: Cosmo orange `#ff7757` (site) vs `#e3502b` (Discord role); Discord role palette vs core palette; no vector logo / wordmark; language policy; module green `#c3d998` not part of core palette.

### tokens/

- Source in DTCG JSON (`color.json`, `typography.json`, `space.json`, `radius.json`, `motion.json`, `discord.json` for role colors).
- Two tiers: primitives (`color.violet.400`-style raw values from the site) and semantic (`color.bg`, `color.surface`, `color.text`, `color.text-muted`, `color.accent.primary` …). Components only use semantic tokens.
- Built with Style Dictionary v4 into `packages/tokens/dist/`:
  - `tokens.css` — CSS custom properties, prefix `--nr-`
  - `tailwind.css` — Tailwind v4 `@theme` block (so Tailwind apps get `bg-nr-surface` etc.)
  - `tokens.ts` + `tokens.json` — typed constants
- Dark is the only theme in v0 (the brand is dark-space). Light theme is out of scope.

### @neverrestdev/css

- Plain CSS, no preprocessor, no Tailwind dependency. Consumes `@neverrestdev/tokens/tokens.css`.
- Classes prefixed `nr-`, BEM-ish modifiers (`nr-button nr-button--primary`); all styles in `@layer nr` so app styles override cleanly.
- Ships `fonts.css` with `@font-face` pointing to fonts from `@neverrestdev/assets`.
- Entry `index.css` imports base (reset, typography) + all components; each component also importable alone.
- v0 components: `button`, `card`, `badge`, `input` (+ label/hint/error), `eyebrow` (Space Mono HUD label, e.g. `01 / COMMUNITY`), `section-heading`.

### @neverrestdev/angular

- Angular 21 library built with ng-packagr; one secondary entry point per component (`@neverrestdev/angular/button`).
- Components add behavior and a11y only and apply `@neverrestdev/css` classes; they ship **no** visual styles of their own. The CSS package is a peer dependency.
- Conventions: standalone, signal inputs/outputs, OnPush, `inject()`, new control flow, zoneless-safe.
- v0: `nrButton` (attribute directive on native `button`/`a`), `nr-card`, `nr-badge`, `nr-form-field` (wraps native input + label/hint/error), `nr-eyebrow`.
- Minimal tests: one rendering test per component (exception to the owner's usual "no frontend tests", since this is a published library).

### @neverrestdev/assets

- Copies the website's `assets/source/` PNGs and `assets/fonts/` (with OFL files) as the v0 asset set.
- Generated outputs: optimized WebP + PNG at fixed sizes (64, 128, 256, 512, 1024) with nearest-neighbour scaling (pixel art must stay crisp), favicon set.
- Folder layout: `logo/`, `mascots/` (astronaut, cosmo), `planets/`, `backgrounds/`, `fonts/`.
- `assets/inspiration/` from the website is not copied (reference material, not brand assets).

### apps/docs (Starlight site for humans)

- Content collection reads `../../guidelines` directly (no copy step, no duplicated files).
- Sidebar ordered: Brand (index, voice, language), Visual (color, typography, logo & mascots, imagery), Channels (discord), Build (components, packages), Open decisions.
- Token pages render swatches/type specimens from `@neverrestdev/tokens` JSON (not hand-written).
- Component examples are plain HTML using `@neverrestdev/css`, with copyable snippets for CSS and Angular usage.
- Downloads page: every asset with size variants and a "download brand kit" zip generated at build time.
- Site styled with NeverRest tokens (dogfooding).
- Generates `llms.txt` (index with summaries) and serves each guideline as raw `.md` at a stable URL, so web-capable agents outside the plugin can read single files.
- Hosted on Cloudflare Pages (same as the website), target domain `brand.never-rest.ch`.

### Agent entry points

- **`skills/neverrest-brand/SKILL.md`** — the only thing an agent loads by default. ≤ 40 lines:
  - frontmatter `description` triggers on NeverRest UI, copy, Discord messages/embeds, banners, assets.
  - body: a table "task → file to read" generated from guideline frontmatter (`summary`), plus pointers to tokens and packages.
  - explicit rule: read only the files the task needs; never copy brand content into memory — memory may hold only "use the neverrest-brand skill".
  - the table is generated by a script from frontmatter, so it can't drift; CI fails if it's stale.
- **Distribution:** public repo, so anyone can `/plugin marketplace add NeverRestDev/neverrest-design`. `.claude-plugin/marketplace.json` at repo root exposing a plugin whose root is the repo, so the skill references `${CLAUDE_PLUGIN_ROOT}/guidelines/<file>.md` and agents read local, versioned files. Non-Claude agents use `AGENTS.md` instructions or the site's `llms.txt` + raw `.md` URLs.
- **`AGENTS.md`** — how to work in this repo: guidelines are the source, regenerate the skill index, token/CSS/Angular layering rules, changesets.

### Tooling & release

- pnpm workspaces, Node 22 (`.nvmrc`), TypeScript strict.
- Changesets for versioning/changelogs; packages published to **public npm** under the `@neverrest` scope (owner decision). Prerequisite: claim the `@neverrest` npm org; if taken, stop and ask before choosing another scope. CI publishes with an npm automation token stored as a repo secret.
- GitHub Actions: on PR — build all, lint, Angular tests, skill-index and token-block freshness checks, site build. On merge to `main` — changesets release + Cloudflare Pages deploy of `apps/docs`.

## Left to the builder

- Exact token naming beyond the conventions above, type scale values, spacing scale.
- Style Dictionary transforms/config details; Astro/Starlight plugin choices for llms.txt and raw-md serving.
- Image pipeline tool (e.g. sharp) and zip generation.
- Exact visual design of v0 components, derived from the website's existing styling.
- CI workflow details.
