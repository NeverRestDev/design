# 0003 – One-way layering; Angular ships no styles

Status: accepted · 2026-12-02

## Context
Styling defined twice (CSS package and Angular component styles) drifts, and the guide site renders plain HTML examples that must match the Angular components.

## Decision
- Packages depend one way: `tokens → css → angular`. `assets` is independent.
- `@neverrestdev/css` holds all visual styles, in `@layer nr`, classes prefixed `nr-`, using semantic tokens only.
- `@neverrestdev/angular` components add behavior and accessibility and apply `nr-` classes. They declare no `styles`/`styleUrl`; `@neverrestdev/css` is a peer dependency.

## Consequences
- A test fails if an Angular component declares styles.
- Consumers must load `@neverrestdev/css` themselves; in dev mode components warn when it's missing.
- With Tailwind v4, consumers declare `@layer theme, base, nr, components, utilities;`.
