---
title: Components
summary: The UI component set (button, card, badge, form field, eyebrow, section heading) and which package to use. Read before building any NeverRest UI.
audience: [dev]
status: v0
order: 9
---

## Packages

| Package | Use |
|---|---|
| `@neverrest/tokens` | CSS variables (`--nr-*`), Tailwind v4 theme, TS constants |
| `@neverrest/css` | Framework-free CSS components (`nr-*` classes) |
| `@neverrest/angular` | Angular components wrapping the CSS classes |
| `@neverrest/assets` | Logo, mascots, planets, fonts (`fonts.css`) |

Global styles for any app:

```css
@import '@neverrest/assets/fonts.css';
@import '@neverrest/css';
```

Tailwind v4 apps add `@import '@neverrest/tokens/tailwind.css';` to get `bg-nr-surface`, `text-nr-violet`, `font-nr-display` and friends.

## Components (v0)

| Component | CSS | Angular |
|---|---|---|
| Button | `.nr-button` + `--primary` / `--secondary` / `--ghost` | `<button nrButton variant="…">` |
| Card | `.nr-card` | `<nr-card>` |
| Badge | `.nr-badge` + `--violet` / `--cyan` / `--orange` / `--neutral` | `<nr-badge tone="…">` |
| Form field | `.nr-field`, `__label`, `__hint`, `__error`, `.nr-input` | `<nr-form-field label hint error>` + `<input nrInput>` |
| Eyebrow (HUD label) | `.nr-eyebrow` | `<nr-eyebrow [index]="1">` |
| Section heading | `.nr-section-heading`, `__eyebrow`, `__title` | CSS only |

Live examples and snippets: [Build → Components](/build/components/).

## Rules

- Use semantic tokens (`--nr-color-surface`), never primitives (`--nr-color-night-800`).
- Angular components never add visual CSS — change `@neverrest/css` instead.
- Override with your own CSS outside `@layer nr`; it wins automatically.
