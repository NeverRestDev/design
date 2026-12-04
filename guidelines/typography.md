---
title: Typography
summary: The three typefaces (display, body, mono), when to use each and the type scale. Read before setting any text in UI or graphics.
audience: [everyone]
status: v0
order: 5
---

Three families, each with one job. All are free (SIL Open Font License) and shipped in `@neverrestdev/assets` and the [downloads](/downloads/).

<!-- tokens:typography.families -->
| Role | Family | Full stack | Use |
| --- | --- | --- | --- |
| display | Barlow Condensed | `"Barlow Condensed", Impact, sans-serif` | Headlines, uppercase |
| body | Space Grotesk | `"Space Grotesk", Arial, sans-serif` | Body text and UI |
| mono | Space Mono | `"Space Mono", ui-monospace, monospace` | HUD labels, eyebrows, data |
<!-- /tokens -->

## Roles

- **Display — Barlow Condensed ExtraBold (800).** Headlines only. Always **UPPERCASE**, tight line height. One accent word may be colored or italic: `A LITTLE SPACE. FOR <em>EVERYONE.</em>`
- **Body — Space Grotesk 400/700.** Paragraphs, buttons, inputs, everything people read. Sentence case.
- **Mono — Space Mono 400.** HUD labels, eyebrows, numbers, coordinates, timestamps. **UPPERCASE**, letter-spaced, small. Pattern: `01 / COMMUNITY`.

## Scale

<!-- tokens:typography.scale -->
| Size | Value | Token |
| --- | --- | --- |
| xs | `0.75rem` | `font.size.xs` |
| sm | `0.875rem` | `font.size.sm` |
| md | `1rem` | `font.size.md` |
| lg | `1.25rem` | `font.size.lg` |
| xl | `1.75rem` | `font.size.xl` |
| 2xl | `2.5rem` | `font.size.2xl` |
| 3xl | `4rem` | `font.size.3xl` |
<!-- /tokens -->

Body text is `md`; HUD labels `xs`–`sm`; headlines `2xl`–`3xl` (fluid on the website).

## Don't

- Don't set body text in the display or mono font.
- Don't use other fonts. Fallbacks (Impact, Arial, monospace) are for loading only.
