---
title: Color
summary: The NeverRest palette, what each color is for and contrast rules. Read before choosing any color for UI, graphics or Discord.
audience: [everyone]
status: v0
order: 4
---

NeverRest is **dark space with bright pixel accents**. Backgrounds are near-black blue; color comes from the astronaut: violet suit, cyan visor, Cosmo orange.

## Core palette

<!-- tokens:color.core -->
| Token | Value | Use |
| --- | --- | --- |
| `color.night.800` | `#10121f` | Raised space surface |
| `color.night.900` | `#080a13` | Deep space background |
| `color.ink` | `#f4f3f8` | Starlight text |
| `color.mist` | `#a0a0b4` | Muted text |
| `color.violet` | `#b5a1fc` | Brand violet (astronaut suit) |
| `color.cyan` | `#64e7ee` | Brand cyan (helmet visor) |
| `color.orange` | `#ff7757` | Brand orange (Cosmo) |
| `color.lime` | `#c3d998` | Open decision: used once on the website, not core |
| `color.line` | `rgba(179, 180, 219, 0.16)` | Hairline borders |
<!-- /tokens -->

## Semantic colors

Use these names in design and code. They map to the core palette, so changes happen in one place.

<!-- tokens:color.semantic -->
| Token | Maps to | Value | Use |
| --- | --- | --- | --- |
| `color.bg` | `color.night.900` | `#080a13` | Page background |
| `color.surface` | `color.night.800` | `#10121f` | Cards, panels, inputs |
| `color.text` | `color.ink` | `#f4f3f8` | Default text |
| `color.text-muted` | `color.mist` | `#a0a0b4` | Secondary text, hints |
| `color.on-accent` | `color.night.900` | `#080a13` | Text on accent fills (buttons, badges) |
| `color.border` | `color.line` | `rgba(179, 180, 219, 0.16)` | Default border |
| `color.accent.primary` | `color.violet` | `#b5a1fc` | Primary actions, focus |
| `color.accent.secondary` | `color.cyan` | `#64e7ee` | Secondary accents, links |
| `color.accent.highlight` | `color.orange` | `#ff7757` | Highlights, errors, Cosmo |
<!-- /tokens -->

## Rules

- **Dark only.** Backgrounds are `bg` or `surface`. There is no light theme.
- **One accent leads.** Per screen or graphic, pick one lead accent (usually violet); others support.
- **Orange is a signal.** Highlights, errors, Cosmo — not large fills.
- **Text** is `text` on dark backgrounds; `text-muted` only for secondary info. All accents pass WCAG AA as text on `bg` and `surface`.
- **Never** put accent text on accent backgrounds, or dark text on `bg`.

:::caution[Open decision]
`lime` appears once on the website (a module card) and is not part of the core palette. Keep, promote or drop? See [Open decisions](./open-decisions.md).
:::

Discord role colors are a separate palette — see [Discord](./discord.md).
