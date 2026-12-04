# NeverRest Design

The NeverRest brand in one place — for people and for agents.

NeverRest is a Swiss gaming community from Bern. This repo defines how it looks and sounds, and ships that as a guide, a downloadable brand kit, code packages and an agent skill.

**Guide:** https://brand.never-rest.ch

## For everyone

- Read the guide: voice, color, type, logo, imagery, Discord.
- Download the brand kit (logo, mascots, planets, fonts) from [Downloads](https://brand.never-rest.ch/downloads/).
- Want to change something? Open an issue or a pull request that edits a file in [`guidelines/`](guidelines/). Unsettled questions live in [Open decisions](guidelines/open-decisions.md).

## For agents

Claude Code — install the skill. It loads a ~30-line index and opens only the topic a task needs; nothing is copied into memory.

```text
/plugin marketplace add NeverRestDev/design
/plugin install neverrest-brand@neverrest
```

Other agents: start at https://brand.never-rest.ch/llms.txt and fetch single topics from `https://brand.never-rest.ch/guidelines/<name>.md`.

## For developers

| Package | What |
|---|---|
| [`@neverrestdev/tokens`](packages/tokens) | CSS variables (`--nr-*`), Tailwind v4 theme, TS constants |
| [`@neverrestdev/css`](packages/css) | Framework-free components (`nr-*` classes) |
| [`@neverrestdev/angular`](packages/angular) | Angular components wrapping the CSS |
| [`@neverrestdev/assets`](packages/assets) | Logo, mascots, planets, backgrounds, fonts |

Packages are on GitHub Packages. Add this to your project's `.npmrc` and authenticate with a GitHub token that has `read:packages`:

```text
@neverrestdev:registry=https://npm.pkg.github.com
```

```sh
pnpm add @neverrestdev/css @neverrestdev/assets   # + @neverrestdev/angular for Angular apps
```

```css
@import '@neverrestdev/assets/fonts.css';
@import '@neverrestdev/css';
```

With Tailwind v4, declare `@layer theme, base, nr, components, utilities;` before importing Tailwind — see [Components](guidelines/components.md#with-tailwind-v4).

## Working in this repo

Install [mise](https://mise.jdx.dev), then:

```sh
mise trust && mise install
mise run setup
mise run dev    # guide site with hot reload
```

`mise run test`, `mise run lint`, and `mise run gen` after editing `guidelines/` or `tokens/`. `mise tasks` lists everything.

- `guidelines/*.md` is the source of truth for content, `tokens/*.json` for values. Never hand-write a value in a guideline — see [AGENTS.md](AGENTS.md).
- Add a changeset (`pnpm changeset`) for every change to a published package. Merging to `main` opens a release PR; merging that publishes to GitHub Packages. Every push to `main` deploys the guide.
- [Architecture](docs/architecture.md), [decisions](docs/adr/), [working with coding agents](docs/agents.md). Ecosystem conventions and per-OS setup: the `conventions` repo.

## License

Code: MIT. Fonts: SIL Open Font License (see `packages/assets/src/fonts`). Logo, mascots and artwork © NeverRest — use them to represent NeverRest.
